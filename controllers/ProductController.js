class ProductController {
  constructor(productService) {
    this.productService = productService;
  }

  getAll = (req, res) => {
    const { search, category } = req.query;
    if (search && category) {
      const results = this.productService.search(search);
      return res.json(results.filter((p) => p.category === category));
    }
    if (search) {
      return res.json(this.productService.search(search));
    }
    if (category) {
      return res.json(this.productService.getAll().filter((p) => p.category === category));
    }
    res.json(this.productService.getAll());
  };

  getById = (req, res) => {
    const product = this.productService.getById(Number(req.params.id));
    if (!product) return res.status(404).json({ error: 'المنتج غير موجود' });
    res.json(product);
  };

  getByBarcode = (req, res) => {
    const product = this.productService.findByBarcode(req.params.code);
    if (!product) return res.status(404).json({ error: 'المنتج غير موجود' });
    res.json(product);
  };

  create = (req, res) => {
    const { name, barcode, category, sellPrice, buyPrice, stock, status, image, supplier } = req.body;
    if (!name || !barcode || !category || !sellPrice) {
      return res.status(400).json({ error: 'بيانات المنتج غير مكتملة' });
    }
    try {
      const product = this.productService.create({
        name, barcode, category,
        sellPrice: Number(sellPrice),
        buyPrice: Number(buyPrice || 0),
        stock: Number(stock || 0),
        status: status || 'active',
        image: image || '',
        supplier: supplier || '',
      });
      res.status(201).json(product);
    } catch (err) {
      if (err.code === 'BARCODE_DUPLICATE') {
        return res.status(409).json({ error: err.message, code: 'BARCODE_DUPLICATE' });
      }
      throw err;
    }
  };

  update = (req, res) => {
    try {
      const product = this.productService.update(Number(req.params.id), req.body);
      if (!product) return res.status(404).json({ error: 'المنتج غير موجود' });
      res.json(product);
    } catch (err) {
      if (err.code === 'BARCODE_DUPLICATE') {
        return res.status(409).json({ error: err.message, code: 'BARCODE_DUPLICATE' });
      }
      throw err;
    }
  };

  delete = (req, res) => {
    this.productService.delete(Number(req.params.id));
    res.json({ message: 'تم حذف المنتج' });
  };
}

module.exports = ProductController;

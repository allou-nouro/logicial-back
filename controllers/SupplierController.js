class SupplierController {
  constructor(supplierService) {
    this.supplierService = supplierService;
  }

  getAll = (req, res) => {
    const { search } = req.query;
    if (search) {
      return res.json(this.supplierService.search(search));
    }
    res.json(this.supplierService.getAll());
  };

  getById = (req, res) => {
    const supplier = this.supplierService.getById(Number(req.params.id));
    if (!supplier) return res.status(404).json({ error: 'المورد غير موجود' });
    res.json(supplier);
  };

  create = (req, res) => {
    const { name, phone } = req.body;
    if (!name) return res.status(400).json({ error: 'اسم المورد مطلوب' });
    const supplier = this.supplierService.create({
      name, phone: phone || '',
    });
    res.status(201).json(supplier);
  };

  update = (req, res) => {
    const supplier = this.supplierService.update(Number(req.params.id), req.body);
    if (!supplier) return res.status(404).json({ error: 'المورد غير موجود' });
    res.json(supplier);
  };

  delete = (req, res) => {
    this.supplierService.delete(Number(req.params.id));
    res.json({ message: 'تم حذف المورد' });
  };
}

module.exports = SupplierController;

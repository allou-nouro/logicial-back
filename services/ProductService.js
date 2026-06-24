class ProductService {
  constructor(productRepo, categoryRepo) {
    this.productRepo = productRepo;
    this.categoryRepo = categoryRepo;
  }

  getAll() {
    return this.productRepo.findAll();
  }

  getById(id) {
    return this.productRepo.findById(id);
  }

  findByBarcode(barcode) {
    return this.productRepo.findByBarcode(barcode);
  }

  search(query) {
    return this.productRepo.search(query);
  }

  create(data) {
    const existing = this.productRepo.findByBarcode(data.barcode);
    if (existing) {
      const err = new Error('الباركود موجود مسبقاً');
      err.status = 409;
      err.code = 'BARCODE_DUPLICATE';
      throw err;
    }
    const existingCat = this.categoryRepo.findByName(data.category);
    if (!existingCat) {
      this.categoryRepo.create({ name: data.category });
    }
    return this.productRepo.create(data);
  }

  update(id, data) {
    if (data.barcode) {
      const existing = this.productRepo.findByBarcode(data.barcode);
      if (existing && existing.id !== id) {
        const err = new Error('الباركود موجود مسبقاً');
        err.status = 409;
        err.code = 'BARCODE_DUPLICATE';
        throw err;
      }
    }
    if (data.category) {
      const existingCat = this.categoryRepo.findByName(data.category);
      if (!existingCat) {
        this.categoryRepo.create({ name: data.category });
      }
    }
    data.updated_at = new Date().toISOString();
    return this.productRepo.update(id, data);
  }

  delete(id) {
    this.productRepo.delete(id);
    return true;
  }
}

module.exports = ProductService;

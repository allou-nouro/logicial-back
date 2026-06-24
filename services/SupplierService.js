class SupplierService {
  constructor(supplierRepo) {
    this.supplierRepo = supplierRepo;
  }

  getAll() {
    return this.supplierRepo.findAll();
  }

  getById(id) {
    return this.supplierRepo.findById(id);
  }

  search(query) {
    return this.supplierRepo.search(query);
  }

  create(data) {
    return this.supplierRepo.create(data);
  }

  update(id, data) {
    return this.supplierRepo.update(id, data);
  }

  delete(id) {
    this.supplierRepo.delete(id);
    return true;
  }
}

module.exports = SupplierService;

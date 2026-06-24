class CustomerService {
  constructor(customerRepo) {
    this.customerRepo = customerRepo;
  }

  getAll() {
    return this.customerRepo.findAll();
  }

  getById(id) {
    return this.customerRepo.findById(id);
  }

  search(query) {
    return this.customerRepo.search(query);
  }

  create(data) {
    return this.customerRepo.create(data);
  }

  update(id, data) {
    return this.customerRepo.update(id, data);
  }
}

module.exports = CustomerService;

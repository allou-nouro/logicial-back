class CategoryService {
  constructor(categoryRepo, productRepo) {
    this.categoryRepo = categoryRepo;
    this.productRepo = productRepo;
  }

  getAll() {
    const categories = this.categoryRepo.findAll();
    const products = this.productRepo.findAll();

    return categories.map((cat) => {
      const count = products.filter((p) => p.category === cat.name).length;
      return { ...cat, productCount: count };
    });
  }
}

module.exports = CategoryService;

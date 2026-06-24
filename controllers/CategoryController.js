class CategoryController {
  constructor(categoryService) {
    this.categoryService = categoryService;
  }

  getAll = (req, res) => {
    res.json(this.categoryService.getAll());
  };
}

module.exports = CategoryController;

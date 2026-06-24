class InvoiceService {
  constructor(invoiceRepo, productRepo) {
    this.invoiceRepo = invoiceRepo;
    this.productRepo = productRepo;
  }

  getAll() {
    return this.invoiceRepo.findAll();
  }

  create(invoiceData) {
    let items = invoiceData.items;
    delete invoiceData.items;

    if (!Array.isArray(items)) {
      items = [];
    }

    const invoice = this.invoiceRepo.createWithItems(invoiceData, items);

    for (const item of items) {
      if (item.productId) {
        const product = this.productRepo.findById(item.productId);
        if (product) {
          this.productRepo.update(item.productId, {
            stock: product.stock - item.quantity,
            updated_at: new Date().toISOString(),
          });
        }
      }
    }

    return invoice;
  }
}

module.exports = InvoiceService;

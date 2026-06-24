class DashboardService {
  constructor(invoiceRepo, debtRepo, productRepo, customerRepo, userRepo) {
    this.invoiceRepo = invoiceRepo;
    this.debtRepo = debtRepo;
    this.productRepo = productRepo;
    this.customerRepo = customerRepo;
    this.userRepo = userRepo;
  }

  getStats() {
    const today = new Date().toISOString().split('T')[0];
    const allInvoices = this.invoiceRepo.findAll();
    const todayInvoices = allInvoices.filter((inv) => inv.date === today);
    const todaySales = todayInvoices.reduce((sum, inv) => sum + inv.total, 0);
    const totalDebt = this.debtRepo.getTotalDebt();
    const totalProfit = allInvoices.reduce((sum, inv) => sum + inv.total * 0.2, 0);

    return {
      todaySales,
      todayInvoicesCount: todayInvoices.length,
      totalInvoices: allInvoices.length,
      totalProfit,
      totalDebt,
      debtCustomers: this.customerRepo.count(),
      totalProducts: this.productRepo.count(),
      totalEmployees: this.userRepo.count(),
    };
  }

  getLowStockProducts(threshold = 10) {
    return this.productRepo.findLowStock(threshold);
  }

  getRecentInvoices(limit = 5) {
    return this.invoiceRepo.findAll()
      .sort((a, b) => b.id - a.id)
      .slice(0, limit);
  }
}

module.exports = DashboardService;

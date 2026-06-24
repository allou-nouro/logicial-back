class DashboardController {
  constructor(dashboardService) {
    this.dashboardService = dashboardService;
  }

  getStats = (req, res) => {
    res.json(this.dashboardService.getStats());
  };

  getLowStock = (req, res) => {
    const threshold = Number(req.query.threshold) || 10;
    res.json(this.dashboardService.getLowStockProducts(threshold));
  };

  getRecentInvoices = (req, res) => {
    const limit = Number(req.query.limit) || 5;
    res.json(this.dashboardService.getRecentInvoices(limit));
  };
}

module.exports = DashboardController;

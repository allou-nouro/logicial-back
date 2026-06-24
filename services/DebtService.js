class DebtService {
  constructor(debtRepo, customerRepo) {
    this.debtRepo = debtRepo;
    this.customerRepo = customerRepo;
  }

  getAll() {
    return this.debtRepo.findAll();
  }

  create(data) {
    const debt = this.debtRepo.create(data);

    if (data.customerId) {
      const customer = this.customerRepo.findById(data.customerId);
      if (customer) {
        this.customerRepo.update(data.customerId, {
          totalDebt: (customer.totalDebt || 0) + data.total,
          invoicesCount: (customer.invoicesCount || 0) + 1,
          lastActivity: new Date().toISOString().split('T')[0],
        });
      }
    }

    return debt;
  }

  pay(debtId, paymentAmount) {
    const debt = this.debtRepo.findById(debtId);
    if (!debt) return null;

    const newPaid = (debt.paid || 0) + paymentAmount;
    const newRemaining = Math.max(0, debt.total - newPaid);
    const newStatus = newRemaining <= 0 ? 'paid' : 'partial';

    const updated = this.debtRepo.update(debtId, {
      paid: newPaid,
      remaining: newRemaining,
      status: newStatus,
    });

    if (debt.customerId) {
      const customer = this.customerRepo.findById(debt.customerId);
      if (customer) {
        const debtInvoices = this.debtRepo.findByCustomer(debt.customerId);
        const totalRemaining = debtInvoices.reduce((s, d) => s + (d.id === debtId ? newRemaining : d.remaining), 0);
        this.customerRepo.update(debt.customerId, {
          totalDebt: totalRemaining,
          lastActivity: new Date().toISOString().split('T')[0],
        });
      }
    }

    return updated;
  }
}

module.exports = DebtService;

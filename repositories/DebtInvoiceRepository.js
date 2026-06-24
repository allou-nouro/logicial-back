const BaseRepository = require('./BaseRepository');

class DebtInvoiceRepository extends BaseRepository {
  constructor(db) {
    super(db, 'debt_invoices');
  }

  findByCustomer(customerId) {
    return this.db.prepare(
      'SELECT * FROM debt_invoices WHERE customerId = ? ORDER BY date DESC'
    ).all(customerId);
  }

  findByStatus(status) {
    return this.db.prepare(
      'SELECT * FROM debt_invoices WHERE status = ? ORDER BY date DESC'
    ).all(status);
  }

  getTotalDebt() {
    const result = this.db.prepare(
      'SELECT COALESCE(SUM(remaining), 0) as total FROM debt_invoices WHERE status != ?'
    ).get('paid');
    return result.total;
  }
}

module.exports = DebtInvoiceRepository;

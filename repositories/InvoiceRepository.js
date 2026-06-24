const BaseRepository = require('./BaseRepository');

class InvoiceRepository extends BaseRepository {
  constructor(db) {
    super(db, 'invoices');
  }

  createWithItems(invoiceData, items) {
    const insertInvoice = this.db.prepare(`
      INSERT INTO invoices (invoiceNumber, date, time, employee, items, total, discount, tax, paymentType)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertItem = this.db.prepare(`
      INSERT INTO invoice_items (invoiceId, productId, productName, quantity, price)
      VALUES (?, ?, ?, ?, ?)
    `);

    const transaction = this.db.transaction(() => {
      const result = insertInvoice.run(
        invoiceData.invoiceNumber,
        invoiceData.date,
        invoiceData.time,
        invoiceData.employee,
        items ? items.length : 0,
        invoiceData.total,
        invoiceData.discount || 0,
        invoiceData.tax || 0,
        invoiceData.paymentType || 'cash'
      );

      const invoiceId = result.lastInsertRowid;

      if (items && items.length > 0) {
        for (const item of items) {
          insertItem.run(invoiceId, item.productId, item.productName, item.quantity, item.price);
        }
      }

      return { id: invoiceId, ...invoiceData };
    });

    return transaction();
  }

  findByDateRange(startDate, endDate) {
    return this.db.prepare(
      'SELECT * FROM invoices WHERE date >= ? AND date <= ? ORDER BY date DESC'
    ).all(startDate, endDate);
  }
}

module.exports = InvoiceRepository;

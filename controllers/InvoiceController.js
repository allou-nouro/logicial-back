class InvoiceController {
  constructor(invoiceService) {
    this.invoiceService = invoiceService;
  }

  getAll = (req, res) => {
    res.json(this.invoiceService.getAll());
  };

  create = (req, res) => {
    const { invoiceNumber, date, time, employee, items, total, discount, tax, paymentType } = req.body;
    if (!invoiceNumber || !date || !employee || total === undefined) {
      return res.status(400).json({ error: 'بيانات الفاتورة غير مكتملة' });
    }
    const invoice = this.invoiceService.create({
      invoiceNumber, date, time, employee,
      items: items || [],
      total: Number(total),
      discount: Number(discount || 0),
      tax: Number(tax || 0),
      paymentType: paymentType || 'cash',
    });
    res.status(201).json(invoice);
  };
}

module.exports = InvoiceController;

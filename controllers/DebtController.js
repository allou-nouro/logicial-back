class DebtController {
  constructor(debtService) {
    this.debtService = debtService;
  }

  getAll = (req, res) => {
    res.json(this.debtService.getAll());
  };

  create = (req, res) => {
    const { invoiceNumber, date, time, employee, customer, customerId, total, paid, remaining, status } = req.body;
    if (!invoiceNumber || !date || !employee || !customer || total === undefined) {
      return res.status(400).json({ error: 'بيانات الدين غير مكتملة' });
    }
    const debt = this.debtService.create({
      invoiceNumber, date, time, employee, customer,
      customerId: customerId || null,
      total: Number(total),
      paid: Number(paid || 0),
      remaining: Number(remaining !== undefined ? remaining : total),
      status: status || 'unpaid',
    });
    res.status(201).json(debt);
  };

  pay = (req, res) => {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'مبلغ السداد غير صحيح' });
    }
    const debt = this.debtService.pay(Number(req.params.id), Number(amount));
    if (!debt) return res.status(404).json({ error: 'فاتورة الدين غير موجودة' });
    res.json(debt);
  };
}

module.exports = DebtController;

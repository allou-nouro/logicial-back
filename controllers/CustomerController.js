class CustomerController {
  constructor(customerService, debtService) {
    this.customerService = customerService;
    this.debtService = debtService;
  }

  getAll = (req, res) => {
    const { search } = req.query;
    if (search) {
      return res.json(this.customerService.search(search));
    }
    res.json(this.customerService.getAll());
  };

  getById = (req, res) => {
    const customer = this.customerService.getById(Number(req.params.id));
    if (!customer) return res.status(404).json({ error: 'العميل غير موجود' });
    res.json(customer);
  };

  create = (req, res) => {
    const { name, phone } = req.body;
    if (!name) return res.status(400).json({ error: 'اسم العميل مطلوب' });
    const customer = this.customerService.create({
      name, phone: phone || '',
      totalDebt: 0,
      invoicesCount: 0,
      lastActivity: new Date().toISOString().split('T')[0],
    });
    res.status(201).json(customer);
  };

  update = (req, res) => {
    const customer = this.customerService.update(Number(req.params.id), req.body);
    if (!customer) return res.status(404).json({ error: 'العميل غير موجود' });
    res.json(customer);
  };

  getInvoices = (req, res) => {
    const invoices = this.debtService.debtRepo.findByCustomer(Number(req.params.id));
    res.json(invoices);
  };
}

module.exports = CustomerController;

class UserController {
  constructor(userService) {
    this.userService = userService;
  }

  getAll = (req, res) => {
    res.json(this.userService.getAll());
  };

  login = (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'اسم المستخدم وكلمة المرور مطلوبان' });
    }
    const user = this.userService.authenticate(username, password);
    if (!user) return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });
    res.json(user);
  };

  create = (req, res) => {
    const { name, username, password, phone, role, status } = req.body;
    if (!name || !username || !password) {
      return res.status(400).json({ error: 'بيانات الموظف غير مكتملة' });
    }
    const user = this.userService.create({
      name, username, password,
      phone: phone || '',
      role: role || 'employee',
      status: status || 'active',
      salesCount: 0,
    });
    res.status(201).json(user);
  };

  update = (req, res) => {
    const user = this.userService.update(Number(req.params.id), req.body);
    if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });
    res.json(user);
  };

  delete = (req, res) => {
    this.userService.delete(Number(req.params.id));
    res.json({ message: 'تم حذف المستخدم' });
  };

  changePassword = (req, res) => {
    const { username, newPassword } = req.body;
    if (!username || !newPassword) {
      return res.status(400).json({ error: 'بيانات تغيير كلمة المرور غير مكتملة' });
    }
    const user = this.userService.changePassword(username, newPassword);
    if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });
    res.json({ message: 'تم تغيير كلمة المرور' });
  };
}

module.exports = UserController;

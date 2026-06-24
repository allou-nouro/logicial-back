exports.run = function (db) {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount > 0) return;

  const insertUser = db.prepare(
    'INSERT INTO users (name, username, password, phone, role, status, salesCount) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  insertUser.run('أحمد المدير', 'admin', 'admin123', '', 'manager', 'active', 0);
  insertUser.run('خالد الموظف', 'employee', 'emp123', '0555 01 23 40', 'employee', 'active', 45);
  insertUser.run('سارة البائع', 'seller', 'seller123', '0555 01 23 41', 'employee', 'active', 62);

  const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get().count;
  if (categoryCount > 0) return;

  const insertCategory = db.prepare('INSERT INTO categories (name) VALUES (?)');
  const categories = ['المواد الغذائية', 'المشروبات', 'الألبان', 'المخبوزات', 'الزيوت', 'العناية'];
  for (const cat of categories) {
    insertCategory.run(cat);
  }

  const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
  if (productCount > 0) return;

  const insertProduct = db.prepare(
    'INSERT INTO products (name, barcode, category, sellPrice, buyPrice, stock, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const products = [
    ['حليب كامل الدسم', '6250123456789', 'الألبان', 250.00, 180.00, 150, 'active'],
    ['خبز كامل', '6250123456796', 'المخبوزات', 50.00, 30.00, 200, 'active'],
    ['مياه معدنية 1.5ل', '6250123456802', 'المشروبات', 30.00, 18.00, 500, 'active'],
    ['زيت زيتون 1ل', '6250123456819', 'الزيوت', 1200.00, 950.00, 80, 'active'],
    ['سكر أبيض 1كغ', '6250123456826', 'المواد الغذائية', 180.00, 140.00, 120, 'active'],
    ['أرز بسمتي 1كغ', '6250123456833', 'المواد الغذائية', 350.00, 280.00, 90, 'active'],
    ['شاي أخضر', '6250123456840', 'المشروبات', 220.00, 170.00, 70, 'active'],
    ['قهوة', '6250123456857', 'المشروبات', 650.00, 500.00, 45, 'active'],
    ['زبادي', '6250123456864', 'الألبان', 180.00, 130.00, 60, 'active'],
    ['جبنة بيضاء', '6250123456871', 'الألبان', 450.00, 350.00, 40, 'active'],
    ['معكرونة 500غ', '6250123456888', 'المواد الغذائية', 120.00, 85.00, 180, 'active'],
    ['صلصة طماطم', '6250123456895', 'المواد الغذائية', 160.00, 120.00, 95, 'active'],
    ['عصير برتقال', '6250123456901', 'المشروبات', 250.00, 190.00, 55, 'active'],
    ['حفاضات أطفال', '6250123456918', 'العناية', 1800.00, 1400.00, 30, 'active'],
    ['شامبو', '6250123456925', 'العناية', 550.00, 420.00, 25, 'active'],
    ['صابون سائل', '6250123456932', 'العناية', 280.00, 200.00, 40, 'active'],
    ['مناديل ورقية', '6250123456949', 'العناية', 150.00, 110.00, 100, 'active'],
    ['زبدة فول سوداني', '6250123456956', 'المواد الغذائية', 400.00, 320.00, 35, 'active'],
    ['مربى', '6250123456963', 'المواد الغذائية', 280.00, 210.00, 50, 'active'],
    ['عسل طبيعي', '6250123456970', 'المواد الغذائية', 1500.00, 1100.00, 20, 'active'],
  ];
  for (const p of products) {
    insertProduct.run(...p);
  }

  const customerCount = db.prepare('SELECT COUNT(*) as count FROM customers').get().count;
  if (customerCount > 0) return;

  const insertCustomer = db.prepare(
    'INSERT INTO customers (name, phone, totalDebt, invoicesCount, lastActivity) VALUES (?, ?, ?, ?, ?)'
  );
  const customers = [
    ['محمد علي', '0555 12 34 56', 4500, 5, '2026-06-20'],
    ['أحمد خالد', '0555 23 45 67', 2300, 3, '2026-06-18'],
    ['فاطمة حسن', '0555 34 56 78', 7800, 8, '2026-06-22'],
    ['يوسف عمر', '0555 45 67 89', 1200, 2, '2026-06-15'],
    ['نورة سعيد', '0555 56 78 90', 9500, 10, '2026-06-21'],
  ];
  for (const c of customers) {
    insertCustomer.run(...c);
  }

  const settingCount = db.prepare('SELECT COUNT(*) as count FROM settings').get().count;
  if (settingCount > 0) return;

  const insertSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
  const settings = [
    ['storeName', 'السوبر ماركت'],
    ['storePhone', '021 00 00 00'],
    ['storeAddress', 'الجزائر العاصمة، الجزائر'],
    ['taxRate', '19'],
    ['currency', 'د.ج'],
    ['currencyCode', 'DZD'],
    ['receiptFooter', 'شكراً لتسوقكم معنا'],
    ['lowStockAlert', '10'],
    ['enableBarcodeSound', 'true'],
    ['autoPrint', 'false'],
    ['language', 'ar'],
  ];
  for (const [key, value] of settings) {
    insertSetting.run(key, value);
  }
};

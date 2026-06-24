const express = require('express');
const cors = require('cors');
const DatabaseManager = require('./database/database');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const customerRoutes = require('./routes/customerRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');
const debtRoutes = require('./routes/debtRoutes');
const userRoutes = require('./routes/userRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const supplierRoutes = require('./routes/supplierRoutes');

const ProductRepository = require('./repositories/ProductRepository');
const CategoryRepository = require('./repositories/CategoryRepository');
const CustomerRepository = require('./repositories/CustomerRepository');
const InvoiceRepository = require('./repositories/InvoiceRepository');
const DebtInvoiceRepository = require('./repositories/DebtInvoiceRepository');
const UserRepository = require('./repositories/UserRepository');
const SettingsRepository = require('./repositories/SettingsRepository');
const SupplierRepository = require('./repositories/SupplierRepository');

const ProductService = require('./services/ProductService');
const CategoryService = require('./services/CategoryService');
const CustomerService = require('./services/CustomerService');
const InvoiceService = require('./services/InvoiceService');
const DebtService = require('./services/DebtService');
const UserService = require('./services/UserService');
const DashboardService = require('./services/DashboardService');
const SettingsService = require('./services/SettingsService');
const SupplierService = require('./services/SupplierService');

const ProductController = require('./controllers/ProductController');
const CategoryController = require('./controllers/CategoryController');
const CustomerController = require('./controllers/CustomerController');
const InvoiceController = require('./controllers/InvoiceController');
const DebtController = require('./controllers/DebtController');
const UserController = require('./controllers/UserController');
const DashboardController = require('./controllers/DashboardController');
const SettingsController = require('./controllers/SettingsController');
const SupplierController = require('./controllers/SupplierController');

function createApp(userDataPath) {
  const dbManager = new DatabaseManager(userDataPath);
  const db = dbManager.initialize();

  const productRepo = new ProductRepository(db);
  const categoryRepo = new CategoryRepository(db);
  const customerRepo = new CustomerRepository(db);
  const invoiceRepo = new InvoiceRepository(db);
  const debtRepo = new DebtInvoiceRepository(db);
  const userRepo = new UserRepository(db);
  const settingsRepo = new SettingsRepository(db);
  const supplierRepo = new SupplierRepository(db);

  const productService = new ProductService(productRepo, categoryRepo);
  const categoryService = new CategoryService(categoryRepo, productRepo);
  const customerService = new CustomerService(customerRepo);
  const invoiceService = new InvoiceService(invoiceRepo, productRepo);
  const debtService = new DebtService(debtRepo, customerRepo);
  const userService = new UserService(userRepo);
  const dashboardService = new DashboardService(invoiceRepo, debtRepo, productRepo, customerRepo, userRepo);
  const settingsService = new SettingsService(settingsRepo);
  const supplierService = new SupplierService(supplierRepo);

  const productController = new ProductController(productService);
  const categoryController = new CategoryController(categoryService);
  const customerController = new CustomerController(customerService, debtService);
  const invoiceController = new InvoiceController(invoiceService);
  const debtController = new DebtController(debtService);
  const userController = new UserController(userService);
  const dashboardController = new DashboardController(dashboardService);
  const settingsController = new SettingsController(settingsService);
  const supplierController = new SupplierController(supplierService);

  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api/products', productRoutes(productController));
  app.use('/api/categories', categoryRoutes(categoryController));
  app.use('/api/customers', customerRoutes(customerController));
  app.use('/api/invoices', invoiceRoutes(invoiceController));
  app.use('/api/debts', debtRoutes(debtController));
  app.use('/api/users', userRoutes(userController));
  app.use('/api/dashboard', dashboardRoutes(dashboardController));
  app.use('/api/settings', settingsRoutes(settingsController));
  app.use('/api/suppliers', supplierRoutes(supplierController));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(err.status || 500).json({
      error: err.message || 'حدث خطأ غير متوقع',
    });
  });

  app.close = function () {
    dbManager.close();
  };

  return app;
}

module.exports = createApp;

exports.up = function (db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT DEFAULT '',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const hasSupplierCol = db.prepare(
    "SELECT COUNT(*) as count FROM pragma_table_info('products') WHERE name = 'supplier'"
  ).get().count;

  if (!hasSupplierCol) {
    db.exec("ALTER TABLE products ADD COLUMN supplier TEXT DEFAULT ''");
  }
};

const BaseRepository = require('./BaseRepository');

class ProductRepository extends BaseRepository {
  constructor(db) {
    super(db, 'products');
  }

  search(query) {
    return this.db.prepare(
      'SELECT * FROM products WHERE name LIKE ? OR barcode LIKE ?'
    ).all(`%${query}%`, `%${query}%`);
  }

  findByBarcode(barcode) {
    return this.db.prepare('SELECT * FROM products WHERE barcode = ?').get(barcode);
  }

  findByCategory(category) {
    return this.db.prepare('SELECT * FROM products WHERE category = ?').all(category);
  }

  findLowStock(threshold) {
    return this.db.prepare('SELECT * FROM products WHERE stock < ? ORDER BY stock ASC').all(threshold);
  }
}

module.exports = ProductRepository;

const BaseRepository = require('./BaseRepository');

class SupplierRepository extends BaseRepository {
  constructor(db) {
    super(db, 'suppliers');
  }

  search(query) {
    return this.db.prepare(
      'SELECT * FROM suppliers WHERE name LIKE ? OR phone LIKE ?'
    ).all(`%${query}%`, `%${query}%`);
  }
}

module.exports = SupplierRepository;

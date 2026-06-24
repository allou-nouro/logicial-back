const BaseRepository = require('./BaseRepository');

class CustomerRepository extends BaseRepository {
  constructor(db) {
    super(db, 'customers');
  }

  search(query) {
    return this.db.prepare(
      'SELECT * FROM customers WHERE name LIKE ? OR phone LIKE ?'
    ).all(`%${query}%`, `%${query}%`);
  }
}

module.exports = CustomerRepository;

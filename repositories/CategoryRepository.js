const BaseRepository = require('./BaseRepository');

class CategoryRepository extends BaseRepository {
  constructor(db) {
    super(db, 'categories');
  }

  findByName(name) {
    return this.db.prepare('SELECT * FROM categories WHERE name = ?').get(name);
  }
}

module.exports = CategoryRepository;

class BaseRepository {
  constructor(db, table) {
    this.db = db;
    this.table = table;
  }

  findAll(filter = {}) {
    let sql = `SELECT * FROM ${this.table}`;
    const conditions = [];
    const values = [];

    for (const [key, value] of Object.entries(filter)) {
      if (value !== undefined && value !== null) {
        conditions.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    return this.db.prepare(sql).all(...values);
  }

  findById(id) {
    return this.db.prepare(`SELECT * FROM ${this.table} WHERE id = ?`).get(id);
  }

  create(data) {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map(() => '?').join(', ');
    const result = this.db.prepare(
      `INSERT INTO ${this.table} (${keys.join(', ')}) VALUES (${placeholders})`
    ).run(...values);
    return { id: result.lastInsertRowid, ...data };
  }

  update(id, data) {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const setClause = keys.map((k) => `${k} = ?`).join(', ');
    this.db.prepare(`UPDATE ${this.table} SET ${setClause} WHERE id = ?`).run(...values, id);
    return this.findById(id);
  }

  delete(id) {
    this.db.prepare(`DELETE FROM ${this.table} WHERE id = ?`).run(id);
  }

  count(filter = {}) {
    let sql = `SELECT COUNT(*) as count FROM ${this.table}`;
    const conditions = [];
    const values = [];

    for (const [key, value] of Object.entries(filter)) {
      if (value !== undefined && value !== null) {
        conditions.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    return this.db.prepare(sql).get(...values).count;
  }
}

module.exports = BaseRepository;

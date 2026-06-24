const sqlite3 = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const MIGRATIONS_TABLE = '_migrations';

class DatabaseManager {
  constructor(userDataPath) {
    this.userDataPath = userDataPath;
    this.db = null;
  }

  initialize() {
    if (!fs.existsSync(this.userDataPath)) {
      fs.mkdirSync(this.userDataPath, { recursive: true });
    }

    const dbPath = path.join(this.userDataPath, 'supermarket.db');
    this.db = new sqlite3(dbPath);

    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');

    this._ensureMigrationsTable();
    this._runMigrations();
    this._runSeeds();

    return this.db;
  }

  _ensureMigrationsTable() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS ${MIGRATIONS_TABLE} (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  _runMigrations() {
    const migrationsDir = path.join(__dirname, 'migrations');
    if (!fs.existsSync(migrationsDir)) return;

    const files = fs.readdirSync(migrationsDir)
      .filter(f => f.endsWith('.js'))
      .sort();

    const executed = this.db.prepare(`SELECT name FROM ${MIGRATIONS_TABLE}`).all().map(r => r.name);

    for (const file of files) {
      if (!executed.includes(file)) {
        const migration = require(path.join(migrationsDir, file));
        migration.up(this.db);
        this.db.prepare(`INSERT INTO ${MIGRATIONS_TABLE} (name) VALUES (?)`).run(file);
      }
    }
  }

  _runSeeds() {
    const seedsDir = path.join(__dirname, 'seeds');
    if (!fs.existsSync(seedsDir)) return;

    const files = fs.readdirSync(seedsDir)
      .filter(f => f.endsWith('.js'))
      .sort();

    for (const file of files) {
      const seed = require(path.join(seedsDir, file));
      seed.run(this.db);
    }
  }

  getDb() {
    return this.db;
  }

  close() {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

module.exports = DatabaseManager;

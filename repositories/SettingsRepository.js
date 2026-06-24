const BOOLEAN_KEYS = ['enableBarcodeSound', 'autoPrint'];

const NUMBER_KEYS = ['taxRate', 'lowStockAlert'];

class SettingsRepository {
  constructor(db) {
    this.db = db;
  }

  getAll() {
    const rows = this.db.prepare('SELECT key, value FROM settings').all();
    const settings = {};
    for (const row of rows) {
      if (BOOLEAN_KEYS.includes(row.key)) {
        settings[row.key] = row.value === 'true';
      } else if (NUMBER_KEYS.includes(row.key)) {
        settings[row.key] = row.value;
      } else {
        settings[row.key] = row.value;
      }
    }
    return settings;
  }

  get(key) {
    const row = this.db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
    return row ? row.value : null;
  }

  set(key, value) {
    this.db.prepare(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?'
    ).run(key, value, value);
  }

  updateMany(settings) {
    const upsert = this.db.prepare(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?'
    );

    const transaction = this.db.transaction(() => {
      for (const [key, value] of Object.entries(settings)) {
        upsert.run(key, value, value);
      }
    });

    transaction();
  }
}

module.exports = SettingsRepository;

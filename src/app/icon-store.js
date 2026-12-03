// Item icons: item id -> PNG, in a SQLite file (Node's built-in driver).
const { DatabaseSync } = require('node:sqlite');

const PREFIX = 'data:image/png;base64,';
const MAX_BYTES = 64 * 1024;

function createIconStore(file) {
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS icons (item_id INTEGER PRIMARY KEY, png BLOB NOT NULL)');
  const select = db.prepare('SELECT png FROM icons WHERE item_id = ?');
  const exists = db.prepare('SELECT 1 FROM icons WHERE item_id = ?');
  const insert = db.prepare('INSERT OR IGNORE INTO icons (item_id, png) VALUES (?, ?)');

  return {
    get: (id) => (Number.isInteger(id) ? select.get(id)?.png : undefined),
    has: (id) => exists.get(id) !== undefined,
    /** Store a PNG data URL; false if it isn't one or the item is already stored. */
    add(id, dataUrl) {
      if (typeof dataUrl !== 'string' || !dataUrl.startsWith(PREFIX)) return false;
      const png = Buffer.from(dataUrl.slice(PREFIX.length), 'base64');
      if (!png.length || png.length > MAX_BYTES) return false;
      return insert.run(id, png).changes > 0;
    },
  };
}

module.exports = { createIconStore };

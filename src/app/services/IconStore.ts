import { DatabaseSync, type StatementSync } from 'node:sqlite';
import { ICON_STORE } from '../../config/app';

const DATA_URL_PREFIX = 'data:image/png;base64,';

export class IconStore {
  private readonly selectIcon: StatementSync;
  private readonly selectExists: StatementSync;
  private readonly insertIcon: StatementSync;

  constructor(file: string) {
    const database = new DatabaseSync(file);

    database.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS icons (item_id INTEGER PRIMARY KEY, png BLOB NOT NULL)
    `);

    this.selectIcon = database.prepare('SELECT png FROM icons WHERE item_id = ?');
    this.selectExists = database.prepare('SELECT 1 FROM icons WHERE item_id = ?');
    this.insertIcon = database.prepare('INSERT OR IGNORE INTO icons (item_id, png) VALUES (?, ?)');
  }

  get(itemId: number): Uint8Array<ArrayBuffer> | null {
    if (!Number.isInteger(itemId)) return null;

    const row = this.selectIcon.get(itemId);

    return (row?.png as Uint8Array<ArrayBuffer> | undefined) ?? null;
  }

  has(itemId: number): boolean {
    return this.selectExists.get(itemId) !== undefined;
  }

  /** False when it isn't a usable PNG data URL or the item already has an icon. */
  add(itemId: number, dataUrl: unknown): boolean {
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith(DATA_URL_PREFIX)) return false;

    const png = Buffer.from(dataUrl.slice(DATA_URL_PREFIX.length), 'base64');

    if (!png.length || png.length > ICON_STORE.MAX_ICON_BYTES) return false;

    return this.insertIcon.run(itemId, png).changes > 0;
  }
}

import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.join(dir, 'persons.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS persons (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    name    TEXT NOT NULL,
    address TEXT NOT NULL
  )
`);

export default db;

/**
 * Database setup: opens (or creates) the SQLite database file and makes sure
 * the `persons` table exists. Exports a single shared connection.
 *
 * better-sqlite3 is synchronous, so queries return results directly
 * instead of Promises.
 */
import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// ES modules have no __dirname; derive this file's directory from import.meta.url
// so the database file always lives next to db.js, whatever the working directory.
const dir = path.dirname(fileURLToPath(import.meta.url));
// Opens persons.db, creating the file on first run.
const db = new Database(path.join(dir, 'persons.db'));

// Create the schema on startup if it is missing (safe to run every time).
// AUTOINCREMENT ensures IDs of deleted persons are never reused.
db.exec(`
  CREATE TABLE IF NOT EXISTS persons (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    name    TEXT NOT NULL,
    address TEXT NOT NULL
  )
`);

export default db;

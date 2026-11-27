/**
 * Express REST API for managing persons.
 *
 * Endpoints (all JSON):
 *   GET    /api/persons      list all persons
 *   GET    /api/persons/:id  get one person
 *   POST   /api/persons      create a person   { name, address }
 *   PUT    /api/persons/:id  update a person   { name, address }
 *   DELETE /api/persons/:id  delete a person
 *
 * Errors are returned as `{ error: string }` with a 400 or 404 status.
 */
import express from 'express';
import cors from 'cors';
import db from './db.js';

const app = express();
// Port can be overridden with the PORT environment variable.
const PORT = process.env.PORT || 3001;

// Allow cross-origin requests from any origin (e.g. the frontend dev server).
app.use(cors());
// Parse JSON request bodies into req.body.
app.use(express.json());

/**
 * Validates a request body for create/update.
 * Both `name` and `address` must be non-empty strings after trimming.
 * Returns `{ name, address }` with trimmed values, or `{ error }` if invalid.
 */
function validate(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const address = typeof body?.address === 'string' ? body.address.trim() : '';
  if (!name || !address) return { error: 'Both name and address are required' };
  return { name, address };
}

// All queries below use `?` placeholders so user input is bound as
// parameters, never concatenated into SQL (prevents SQL injection).

// Get all persons, ordered by ID.
app.get('/api/persons', (req, res) => {
  const rows = db.prepare('SELECT * FROM persons ORDER BY id').all();
  res.json(rows);
});

// Get one person by ID; 404 if no such row.
app.get('/api/persons/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM persons WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Person not found' });
  res.json(row);
});

// Add new person; responds 201 with the created record including its new ID.
app.post('/api/persons', (req, res) => {
  const v = validate(req.body);
  if (v.error) return res.status(400).json(v);
  const info = db.prepare('INSERT INTO persons (name, address) VALUES (?, ?)').run(v.name, v.address);
  // lastInsertRowid may be a BigInt; convert so it serializes to JSON.
  res.status(201).json({ id: Number(info.lastInsertRowid), name: v.name, address: v.address });
});

// Update person; 404 if no row matched the ID.
app.put('/api/persons/:id', (req, res) => {
  const v = validate(req.body);
  if (v.error) return res.status(400).json(v);
  const info = db.prepare('UPDATE persons SET name = ?, address = ? WHERE id = ?')
    .run(v.name, v.address, req.params.id);
  // `changes` is the number of rows affected; 0 means the ID does not exist.
  if (info.changes === 0) return res.status(404).json({ error: 'Person not found' });
  res.json({ id: Number(req.params.id), name: v.name, address: v.address });
});

// Delete person; responds 204 No Content on success, 404 if not found.
app.delete('/api/persons/:id', (req, res) => {
  const info = db.prepare('DELETE FROM persons WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Person not found' });
  res.status(204).end();
});

// Start the HTTP server.
app.listen(PORT, () => console.log(`Backend running at http://localhost:${PORT}`));

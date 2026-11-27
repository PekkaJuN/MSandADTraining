import express from 'express';
import cors from 'cors';
import db from './db.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

function validate(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const address = typeof body?.address === 'string' ? body.address.trim() : '';
  if (!name || !address) return { error: 'Both name and address are required' };
  return { name, address };
}

// Get all persons
app.get('/api/persons', (req, res) => {
  const rows = db.prepare('SELECT * FROM persons ORDER BY id').all();
  res.json(rows);
});

// Get one person
app.get('/api/persons/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM persons WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Person not found' });
  res.json(row);
});

// Add new person
app.post('/api/persons', (req, res) => {
  const v = validate(req.body);
  if (v.error) return res.status(400).json(v);
  const info = db.prepare('INSERT INTO persons (name, address) VALUES (?, ?)').run(v.name, v.address);
  res.status(201).json({ id: Number(info.lastInsertRowid), name: v.name, address: v.address });
});

// Update person
app.put('/api/persons/:id', (req, res) => {
  const v = validate(req.body);
  if (v.error) return res.status(400).json(v);
  const info = db.prepare('UPDATE persons SET name = ?, address = ? WHERE id = ?')
    .run(v.name, v.address, req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Person not found' });
  res.json({ id: Number(req.params.id), name: v.name, address: v.address });
});

// Delete person
app.delete('/api/persons/:id', (req, res) => {
  const info = db.prepare('DELETE FROM persons WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Person not found' });
  res.status(204).end();
});

app.listen(PORT, () => console.log(`Backend running at http://localhost:${PORT}`));


const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();

app.use(cors());
app.use(express.json());

// Home API
app.get('/', (req, res) => {
  res.send('Assetora API is running!');
});

// Get all assets and filter by license
app.get('/api/assets', (req, res) => {
  const { license } = req.query;

  let assets;

  if (license) {
    assets = db.prepare(
      'SELECT * FROM assets WHERE license = ? ORDER BY id DESC'
    ).all(license);
  } else {
    assets = db.prepare(
      'SELECT * FROM assets ORDER BY id DESC'
    ).all();
  }

  res.json(assets);
});

// Add new asset
app.post('/api/assets', (req, res) => {
  const { name, type, license, description } = req.body;

  if (
    !name?.trim() ||
    !type?.trim() ||
    !license?.trim()
  ) {
    return res.status(400).json({
      message: 'Name, type and license are required'
    });
  }

  const result = db.prepare(`
    INSERT INTO assets (name, type, license, description)
    VALUES (?, ?, ?, ?)
  `).run(
    name.trim(),
    type.trim(),
    license.trim(),
    description?.trim() || ''
  );

  const asset = db.prepare(
    'SELECT * FROM assets WHERE id = ?'
  ).get(result.lastInsertRowid);

  res.status(201).json(asset);
});

// Update asset
app.put('/api/assets/:id', (req, res) => {
  const { name, type, license, description } = req.body;

  if (!name?.trim() || !type?.trim() || !license?.trim()) {
    return res.status(400).json({
      message: 'Name, type and license are required'
    });
  }

  const result = db.prepare(`
    UPDATE assets
    SET name = ?, type = ?, license = ?, description = ?
    WHERE id = ?
  `).run(
    name.trim(),
    type.trim(),
    license.trim(),
    description?.trim() || '',
    req.params.id
  );

  if (!result.changes) {
    return res.status(404).json({ message: 'Asset not found' });
  }

  res.json({ message: 'Asset updated successfully' });
});

// Delete asset
app.delete('/api/assets/:id', (req, res) => {
  const result = db.prepare(
    'DELETE FROM assets WHERE id = ?'
  ).run(req.params.id);

  if (!result.changes) {
    return res.status(404).json({ message: 'Asset not found' });
  }

  res.json({ message: 'Asset deleted successfully' });
});

app.listen(process.env.PORT || 5000, () => {
  console.log('Assetora API running');
});

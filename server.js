require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'la-bella-secret-key';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '1234';
const DB_PATH = path.join(__dirname, 'database.sqlite');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOADS_DIR));

// Multer setup for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

let db;

function saveDatabase() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function runQuery(sql, params = []) {
  db.run(sql, params);
  saveDatabase();
}

// Auth middleware
function requireAdmin(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    jwt.verify(auth.split(' ')[1], JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

async function startServer() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT,
      image TEXT,
      available INTEGER DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS promos (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT,
      badge TEXT,
      image TEXT,
      active INTEGER DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS socials (
      id TEXT PRIMARY KEY,
      platform TEXT NOT NULL,
      handle TEXT,
      url TEXT
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);
  saveDatabase();

  // Routes
  app.post('/api/login', (req, res) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
      const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
      return res.json({ token });
    }
    res.status(401).json({ error: 'Incorrect password' });
  });

  app.get('/api/data', (req, res) => {
    const products = queryAll('SELECT * FROM products').map(p => ({
      ...p,
      available: Boolean(p.available)
    }));
    const promos = queryAll('SELECT * FROM promos').map(pr => ({
      ...pr,
      active: Boolean(pr.active)
    }));
    const socials = queryAll('SELECT * FROM socials');
    const settingsRows = queryAll('SELECT * FROM settings');
    const settings = {};
    settingsRows.forEach(r => {
      try {
        settings[r.key] = JSON.parse(r.value);
      } catch {
        settings[r.key] = r.value;
      }
    });

    res.json({ products, promos, socials, settings });
  });

  app.post('/api/upload', requireAdmin, upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    res.json({ url: `/uploads/${req.file.filename}` });
  });

  // Products CRUD
  app.post('/api/products', requireAdmin, (req, res) => {
    const { id, name, category, price, description, image, available } = req.body;
    const itemId = id || Date.now().toString();
    runQuery(
      `INSERT OR REPLACE INTO products (id, name, category, price, description, image, available)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [itemId, name, category, Number(price), description || '', image || '', available === false ? 0 : 1]
    );
    res.json({ success: true, id: itemId });
  });

  app.delete('/api/products/:id', requireAdmin, (req, res) => {
    runQuery('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  });

  // Promos CRUD
  app.post('/api/promos', requireAdmin, (req, res) => {
    const { id, title, subtitle, badge, image, active } = req.body;
    const promoId = id || Date.now().toString();
    runQuery(
      `INSERT OR REPLACE INTO promos (id, title, subtitle, badge, image, active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [promoId, title, subtitle || '', badge || '', image || '', active === false ? 0 : 1]
    );
    res.json({ success: true, id: promoId });
  });

  app.delete('/api/promos/:id', requireAdmin, (req, res) => {
    runQuery('DELETE FROM promos WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  });

  // Socials CRUD
  app.post('/api/socials', requireAdmin, (req, res) => {
    const { id, platform, handle, url } = req.body;
    const socialId = id || Date.now().toString();
    runQuery(
      `INSERT OR REPLACE INTO socials (id, platform, handle, url)
       VALUES (?, ?, ?, ?)`,
      [socialId, platform, handle || '', url || '']
    );
    res.json({ success: true, id: socialId });
  });

  app.delete('/api/socials/:id', requireAdmin, (req, res) => {
    runQuery('DELETE FROM socials WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  });

  // Settings
  app.post('/api/settings', requireAdmin, (req, res) => {
    const entries = Object.entries(req.body);
    for (const [key, value] of entries) {
      db.run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [
        key,
        typeof value === 'string' ? value : JSON.stringify(value)
      ]);
    }
    saveDatabase();
    res.json({ success: true });
  });

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
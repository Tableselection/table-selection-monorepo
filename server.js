require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const { parse } = require('csv-parse/sync');

const { init: initDb, save: saveDb, getDb } = require('./src/database');
const { generateToken, authMiddleware } = require('./src/auth');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));
app.use(express.json());

// Helpers
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function loadTables() {
  const csvPath = path.join(__dirname, 'data', 'jogos.csv');
  if (!fs.existsSync(csvPath)) return [];
  const raw = fs.readFileSync(csvPath, 'utf-8');
  return parse(raw, { columns: true, skip_empty_lines: true, trim: true });
}

// Auth Routes
app.post('/api/auth/register', (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, senha e nome são obrigatórios' });
    }

    const db = getDb();
    const existing = db.exec("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0 && existing[0].values.length > 0) {
      return res.status(409).json({ error: 'Email já cadastrado' });
    }

    const password_hash = hashPassword(password);
    db.run("INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)", [email, password_hash, name]);
    saveDb();

    const rows = db.exec("SELECT last_insert_rowid() as id");
    const id = rows[0].values[0][0];
    const user = { id, email, name, plan: 'free' };
    const token = generateToken(user);

    return res.status(201).json({ token, user });
  } catch (err) {
    console.error('Register error:', err.message);
    return res.status(500).json({ error: 'Erro interno ao registrar' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    const db = getDb();
    const result = db.exec("SELECT id, email, password_hash, name, plan FROM users WHERE email = ?", [email]);
    if (!result.length || !result[0].values.length) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const row = result[0].values[0];
    const cols = result[0].columns;
    const user = {};
    cols.forEach((c, i) => { user[c] = row[i]; });

    const password_hash = hashPassword(password);
    if (user.password_hash !== password_hash) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const token = generateToken(user);
    return res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, plan: user.plan }
    });
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ error: 'Erro interno ao fazer login' });
  }
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const result = db.exec("SELECT id, email, name, plan, created_at FROM users WHERE id = ?", [req.user.id]);
    if (!result.length || !result[0].values.length) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    const row = result[0].values[0];
    const cols = result[0].columns;
    const user = {};
    cols.forEach((c, i) => { user[c] = row[i]; });
    return res.json({ user });
  } catch (err) {
    console.error('Me error:', err.message);
    return res.status(500).json({ error: 'Erro interno' });
  }
});

// Tables Route
app.get('/api/tables', (req, res) => {
  try {
    let tables = loadTables();
    const filters = req.query;
    for (const [key, value] of Object.entries(filters)) {
      if (!value) continue;
      tables = tables.filter(row => {
        const cell = row[key];
        if (cell === undefined) return true;
        return cell.toLowerCase().includes(value.toLowerCase());
      });
    }
    return res.json({ total: tables.length, tables });
  } catch (err) {
    console.error('Tables error:', err.message);
    return res.status(500).json({ error: 'Erro ao carregar mesas' });
  }
});

// Plans Route
app.get('/api/plans', (_req, res) => {
  const plans = [
    { name: 'Free', price: 0, features: ['Visualizar mesas', 'Filtros básicos'] },
    { name: 'Pro', price: 49, features: ['Fish Score', 'Alertas IA', '3 Agentes', 'Histórico'] },
    { name: 'VIP', price: 99, features: ['Tudo do Pro', '8 Agentes', 'Marketing IA', 'Suporte prioritário'] }
  ];
  return res.json({ plans });
});

// Static files & SPA fallback
const DIST = path.join(__dirname, 'dashboard', 'dist');
app.use(express.static(DIST));

app.get('*', (_req, res) => {
  const index = path.join(DIST, 'index.html');
  if (fs.existsSync(index)) {
    return res.sendFile(index);
  }
  return res.status(404).json({ error: 'Dashboard não encontrado. Execute: cd dashboard && npm run build' });
});

// Start
async function start() {
  try {
    await initDb();
    console.log('  DB initialized');
    app.listen(PORT, () => {
      console.log(`\n  Table Selection Light rodando na porta ${PORT}`);
      console.log(`  http://localhost:${PORT}\n`);
    });
  } catch (err) {
    console.error('Failed to start:', err);
    process.exit(1);
  }
}

start();

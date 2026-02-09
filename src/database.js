// ═══════════════════════════════════════════════════════
// DATABASE — Table Selection Pro (sql.js)
// ═══════════════════════════════════════════════════════

const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'pro.db');

let db;

async function init() {
  try {
    const SQL = await initSqlJs();

    if (fs.existsSync(DB_PATH)) {
      const buffer = fs.readFileSync(DB_PATH);
      db = new SQL.Database(buffer);
    } else {
      db = new SQL.Database();
    }

    // Users table (SaaS accounts)
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        name TEXT NOT NULL,
        plan TEXT DEFAULT 'free',
        stripe_customer_id TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      )
    `);

    // Clientes table (CRM contacts / leads)
    db.run(`
      CREATE TABLE IF NOT EXISTS clientes (
        phone TEXT PRIMARY KEY,
        nome TEXT,
        app_preferido TEXT,
        modalidade_preferida TEXT,
        stake_preferido TEXT,
        status TEXT DEFAULT 'lead',
        notas TEXT,
        fish_score REAL DEFAULT 0,
        criado_em TEXT DEFAULT (datetime('now')),
        atualizado_em TEXT DEFAULT (datetime('now'))
      )
    `);

    // Conversas table (chat history)
    db.run(`
      CREATE TABLE IF NOT EXISTS conversas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        phone TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        timestamp TEXT DEFAULT (datetime('now'))
      )
    `);

    // Saldos table (chip balances)
    db.run(`
      CREATE TABLE IF NOT EXISTS saldos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        phone TEXT NOT NULL,
        clube TEXT NOT NULL,
        saldo REAL DEFAULT 0,
        atualizado_em TEXT DEFAULT (datetime('now'))
      )
    `);

    // Logs do agente (agent activity logs)
    db.run(`
      CREATE TABLE IF NOT EXISTS logs_agente (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tipo TEXT NOT NULL,
        agente TEXT,
        dados TEXT,
        timestamp TEXT DEFAULT (datetime('now'))
      )
    `);

    save();
    console.log('[DB] Initialized (sql.js) -', DB_PATH);
    return db;
  } catch (err) {
    console.error('[DB] Init error:', err.message);
    throw err;
  }
}

function save() {
  try {
    if (!db) return;
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  } catch (err) {
    console.error('[DB] Save error:', err.message);
  }
}

function getDb() {
  return db;
}

module.exports = { init, save, getDb };

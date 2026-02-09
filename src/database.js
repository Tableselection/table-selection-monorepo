// ===================================================
// DATABASE — Table Selection Mobile (sql.js)
// ===================================================

var initSqlJs = require('sql.js');
var path = require('path');
var fs = require('fs');

var DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) {
  try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) { /* ignore */ }
}

var DB_PATH = path.join(DATA_DIR, 'mobile.db');

var db;

async function init() {
  try {
    var SQL = await initSqlJs();

    if (fs.existsSync(DB_PATH)) {
      var buffer = fs.readFileSync(DB_PATH);
      db = new SQL.Database(buffer);
    } else {
      db = new SQL.Database();
    }

    // Users table (SaaS accounts)
    db.run(
      "CREATE TABLE IF NOT EXISTS users (" +
      "id INTEGER PRIMARY KEY AUTOINCREMENT," +
      "email TEXT UNIQUE NOT NULL," +
      "password_hash TEXT NOT NULL," +
      "name TEXT NOT NULL," +
      "plan TEXT DEFAULT 'free'," +
      "created_at TEXT DEFAULT (datetime('now'))" +
      ")"
    );

    // Clientes table (CRM contacts / leads)
    db.run(
      "CREATE TABLE IF NOT EXISTS clientes (" +
      "phone TEXT PRIMARY KEY," +
      "nome TEXT," +
      "app_preferido TEXT," +
      "modalidade_preferida TEXT," +
      "stake_preferido TEXT," +
      "status TEXT DEFAULT 'lead'," +
      "notas TEXT," +
      "criado_em TEXT DEFAULT (datetime('now'))," +
      "atualizado_em TEXT DEFAULT (datetime('now'))" +
      ")"
    );

    // Conversas table (chat history)
    db.run(
      "CREATE TABLE IF NOT EXISTS conversas (" +
      "id INTEGER PRIMARY KEY AUTOINCREMENT," +
      "phone TEXT NOT NULL," +
      "role TEXT NOT NULL," +
      "content TEXT NOT NULL," +
      "timestamp TEXT DEFAULT (datetime('now'))" +
      ")"
    );

    // Push subscriptions table
    db.run(
      "CREATE TABLE IF NOT EXISTS push_subscriptions (" +
      "id INTEGER PRIMARY KEY AUTOINCREMENT," +
      "user_id INTEGER NOT NULL," +
      "endpoint TEXT NOT NULL," +
      "keys_json TEXT NOT NULL," +
      "created_at TEXT DEFAULT (datetime('now'))" +
      ")"
    );

    // Favoritos table (user favorites)
    db.run(
      "CREATE TABLE IF NOT EXISTS favoritos (" +
      "id INTEGER PRIMARY KEY AUTOINCREMENT," +
      "user_id INTEGER NOT NULL," +
      "clube_id TEXT NOT NULL," +
      "created_at TEXT DEFAULT (datetime('now'))" +
      ")"
    );

    // Alertas table (user alerts)
    db.run(
      "CREATE TABLE IF NOT EXISTS alertas (" +
      "id INTEGER PRIMARY KEY AUTOINCREMENT," +
      "user_id INTEGER NOT NULL," +
      "tipo TEXT NOT NULL," +
      "mensagem TEXT NOT NULL," +
      "lida INTEGER DEFAULT 0," +
      "created_at TEXT DEFAULT (datetime('now'))" +
      ")"
    );

    // Logs do agente (agent activity logs)
    db.run(
      "CREATE TABLE IF NOT EXISTS logs_agente (" +
      "id INTEGER PRIMARY KEY AUTOINCREMENT," +
      "tipo TEXT NOT NULL," +
      "agente TEXT," +
      "dados TEXT," +
      "timestamp TEXT DEFAULT (datetime('now'))" +
      ")"
    );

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
    var data = db.export();
    var buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  } catch (err) {
    console.error('[DB] Save error:', err.message);
  }
}

function getDb() {
  return db;
}

module.exports = { init: init, save: save, getDb: getDb };

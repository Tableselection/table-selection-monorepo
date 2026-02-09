// ═══════════════════════════════════════════════════════
// DATABASE — Multi-tenant SQLite via sql.js
// Table Selection Enterprise v1.0
// All tables have org_id for multi-tenant isolation
// ═══════════════════════════════════════════════════════

var initSqlJs = require('sql.js');
var fs = require('fs');
var path = require('path');
var config = require('../config');

var DB_PATH = path.resolve(config.dbPath || path.join(__dirname, '..', 'data', 'enterprise.db'));

var db = null;

// ─── INIT ────────────────────────────────────────────

async function init() {
  try {
    var SQL = await initSqlJs();
    var dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (fs.existsSync(DB_PATH)) {
      var buffer = fs.readFileSync(DB_PATH);
      db = new SQL.Database(buffer);
    } else {
      db = new SQL.Database();
    }

    // ─── ORGANIZATIONS ─────────────────────────────
    db.run(
      'CREATE TABLE IF NOT EXISTS organizations (' +
      '  id INTEGER PRIMARY KEY AUTOINCREMENT,' +
      '  name TEXT NOT NULL,' +
      '  slug TEXT UNIQUE,' +
      '  plan TEXT DEFAULT \'enterprise\',' +
      '  white_label_config TEXT DEFAULT \'{}\',' +
      '  stripe_customer_id TEXT,' +
      '  created_at TEXT DEFAULT (datetime(\'now\'))' +
      ')'
    );

    // ─── USERS ─────────────────────────────────────
    db.run(
      'CREATE TABLE IF NOT EXISTS users (' +
      '  id INTEGER PRIMARY KEY AUTOINCREMENT,' +
      '  org_id INTEGER,' +
      '  email TEXT UNIQUE NOT NULL,' +
      '  password_hash TEXT NOT NULL,' +
      '  name TEXT DEFAULT \'\',' +
      '  role TEXT DEFAULT \'player\',' +
      '  created_at TEXT DEFAULT (datetime(\'now\'))' +
      ')'
    );

    // ─── CLIENTES (CRM) ───────────────────────────
    db.run(
      'CREATE TABLE IF NOT EXISTS clientes (' +
      '  phone TEXT NOT NULL,' +
      '  org_id INTEGER NOT NULL,' +
      '  nome TEXT,' +
      '  app_preferido TEXT,' +
      '  modalidade_preferida TEXT,' +
      '  stake_preferido TEXT,' +
      '  status TEXT DEFAULT \'lead\',' +
      '  notas TEXT,' +
      '  fish_score INTEGER DEFAULT 0,' +
      '  criado_em TEXT DEFAULT (datetime(\'now\')),' +
      '  atualizado_em TEXT DEFAULT (datetime(\'now\')),' +
      '  PRIMARY KEY (phone, org_id)' +
      ')'
    );

    // ─── CONVERSAS ─────────────────────────────────
    db.run(
      'CREATE TABLE IF NOT EXISTS conversas (' +
      '  id INTEGER PRIMARY KEY AUTOINCREMENT,' +
      '  org_id INTEGER NOT NULL,' +
      '  phone TEXT NOT NULL,' +
      '  role TEXT NOT NULL,' +
      '  content TEXT NOT NULL,' +
      '  timestamp TEXT DEFAULT (datetime(\'now\'))' +
      ')'
    );

    // ─── TEAM MEMBERS ──────────────────────────────
    db.run(
      'CREATE TABLE IF NOT EXISTS team_members (' +
      '  id INTEGER PRIMARY KEY AUTOINCREMENT,' +
      '  org_id INTEGER NOT NULL,' +
      '  name TEXT NOT NULL,' +
      '  email TEXT,' +
      '  role TEXT DEFAULT \'player\',' +
      '  bankroll REAL DEFAULT 0,' +
      '  profit_loss REAL DEFAULT 0,' +
      '  sessions_count INTEGER DEFAULT 0,' +
      '  created_at TEXT DEFAULT (datetime(\'now\'))' +
      ')'
    );

    // ─── SALDOS ────────────────────────────────────
    db.run(
      'CREATE TABLE IF NOT EXISTS saldos (' +
      '  id INTEGER PRIMARY KEY AUTOINCREMENT,' +
      '  org_id INTEGER NOT NULL,' +
      '  phone TEXT NOT NULL,' +
      '  clube TEXT,' +
      '  saldo REAL DEFAULT 0,' +
      '  atualizado_em TEXT DEFAULT (datetime(\'now\'))' +
      ')'
    );

    // ─── LOGS AGENTE ───────────────────────────────
    db.run(
      'CREATE TABLE IF NOT EXISTS logs_agente (' +
      '  id INTEGER PRIMARY KEY AUTOINCREMENT,' +
      '  org_id INTEGER,' +
      '  tipo TEXT NOT NULL,' +
      '  agente TEXT,' +
      '  dados TEXT,' +
      '  timestamp TEXT DEFAULT (datetime(\'now\'))' +
      ')'
    );

    // ─── MARKETING CONTENT ─────────────────────────
    db.run(
      'CREATE TABLE IF NOT EXISTS marketing_content (' +
      '  id INTEGER PRIMARY KEY AUTOINCREMENT,' +
      '  org_id INTEGER NOT NULL,' +
      '  tipo TEXT DEFAULT \'post\',' +
      '  conteudo TEXT,' +
      '  status TEXT DEFAULT \'rascunho\',' +
      '  agendado_para TEXT,' +
      '  criado_em TEXT DEFAULT (datetime(\'now\'))' +
      ')'
    );

    // ─── NOTIFICACOES ──────────────────────────────
    db.run(
      'CREATE TABLE IF NOT EXISTS notificacoes (' +
      '  id INTEGER PRIMARY KEY AUTOINCREMENT,' +
      '  org_id INTEGER NOT NULL,' +
      '  tipo TEXT NOT NULL,' +
      '  mensagem TEXT,' +
      '  lida INTEGER DEFAULT 0,' +
      '  criado_em TEXT DEFAULT (datetime(\'now\'))' +
      ')'
    );

    save();
    console.log('[DATABASE] Enterprise database initialized at', DB_PATH);
  } catch (err) {
    console.error('[DATABASE] Init error:', err.message);
    throw err;
  }
}

// ─── SAVE TO DISK ──────────────────────────────────

function save() {
  try {
    if (!db) return;
    var data = db.export();
    var buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  } catch (err) {
    console.error('[DATABASE] Save error:', err.message);
  }
}

// ─── GET DB INSTANCE ───────────────────────────────

function getDb() {
  return db;
}

// ─── QUERY HELPERS ─────────────────────────────────

function run(sql, params) {
  try {
    if (!db) throw new Error('Database not initialized');
    db.run(sql, params || []);
    save();
  } catch (err) {
    console.error('[DATABASE] Run error:', err.message);
    throw err;
  }
}

function get(sql, params) {
  try {
    if (!db) return null;
    var result = db.exec(sql, params || []);
    if (!result.length || !result[0].values.length) return null;
    var cols = result[0].columns;
    var row = result[0].values[0];
    var obj = {};
    cols.forEach(function (c, i) { obj[c] = row[i]; });
    return obj;
  } catch (err) {
    console.error('[DATABASE] Get error:', err.message);
    return null;
  }
}

function all(sql, params) {
  try {
    if (!db) return [];
    var result = db.exec(sql, params || []);
    if (!result.length || !result[0].values.length) return [];
    var cols = result[0].columns;
    return result[0].values.map(function (row) {
      var obj = {};
      cols.forEach(function (c, i) { obj[c] = row[i]; });
      return obj;
    });
  } catch (err) {
    console.error('[DATABASE] All error:', err.message);
    return [];
  }
}

module.exports = {
  init: init,
  save: save,
  getDb: getDb,
  run: run,
  get: get,
  all: all,
};

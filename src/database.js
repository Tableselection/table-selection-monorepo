const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'api.db');

let db = null;

async function init() {
  try {
    const SQL = await initSqlJs();

    if (fs.existsSync(DB_PATH)) {
      const buffer = fs.readFileSync(DB_PATH);
      db = new SQL.Database(buffer);
    } else {
      db = new SQL.Database();
    }

    // API Users — developer accounts
    db.run(`
      CREATE TABLE IF NOT EXISTS api_users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        name TEXT DEFAULT '',
        plan TEXT DEFAULT 'free',
        created_at TEXT DEFAULT (datetime('now'))
      )
    `);

    // API Keys — authentication tokens
    db.run(`
      CREATE TABLE IF NOT EXISTS api_keys (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        key TEXT UNIQUE NOT NULL,
        name TEXT DEFAULT '',
        scopes TEXT DEFAULT '["tables:read"]',
        rate_limit INTEGER DEFAULT 100,
        active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT (datetime('now')),
        last_used_at TEXT,
        FOREIGN KEY (user_id) REFERENCES api_users(id)
      )
    `);

    // Webhooks — event subscriptions
    db.run(`
      CREATE TABLE IF NOT EXISTS webhooks (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        url TEXT NOT NULL,
        events TEXT DEFAULT '[]',
        secret TEXT NOT NULL,
        active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES api_users(id)
      )
    `);

    // Webhook deliveries — delivery log
    db.run(`
      CREATE TABLE IF NOT EXISTS webhook_deliveries (
        id TEXT PRIMARY KEY,
        webhook_id TEXT NOT NULL,
        event TEXT NOT NULL,
        payload TEXT,
        status_code INTEGER,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (webhook_id) REFERENCES webhooks(id)
      )
    `);

    // Request logs — API usage tracking
    db.run(`
      CREATE TABLE IF NOT EXISTS request_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        api_key_id TEXT,
        method TEXT,
        path TEXT,
        status_code INTEGER,
        response_time_ms INTEGER,
        created_at TEXT DEFAULT (datetime('now'))
      )
    `);

    save();
    console.log('[DB] Database initialized');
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
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, buffer);
  } catch (err) {
    console.error('[DB] Save error:', err.message);
  }
}

function getDb() {
  return db;
}

// Helper: run SQL and save
function run(sql, params) {
  try {
    if (params && params.length > 0) {
      db.run(sql, params);
    } else {
      db.run(sql);
    }
    save();
  } catch (err) {
    console.error('[DB] Run error:', err.message);
    throw err;
  }
}

// Helper: get one row
function get(sql, params) {
  try {
    const stmt = db.prepare(sql);
    if (params && params.length > 0) {
      stmt.bind(params);
    }
    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      return row;
    }
    stmt.free();
    return null;
  } catch (err) {
    console.error('[DB] Get error:', err.message);
    return null;
  }
}

// Helper: get all rows
function all(sql, params) {
  try {
    const results = [];
    const stmt = db.prepare(sql);
    if (params && params.length > 0) {
      stmt.bind(params);
    }
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
  } catch (err) {
    console.error('[DB] All error:', err.message);
    return [];
  }
}

module.exports = {
  init,
  save,
  getDb,
  run,
  get,
  all,
};

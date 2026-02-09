// ===================================================
// SERVER — Table Selection Mobile v1.0
// Express server: auth, tables, push, favorites, alerts
// Port 3005
// ===================================================

require('dotenv').config();

var express = require('express');
var helmet = require('helmet');
var morgan = require('morgan');
var crypto = require('crypto');
var path = require('path');
var fs = require('fs');

var config = require('./config');
var database = require('./src/database');
var auth = require('./src/auth');
var knowledge = require('./src/knowledge');
var eventBus = require('./src/event-bus');

var agent = null;
var masterAgent = null;
var pushNotifications = null;

var app = express();
var PORT = config.server.port;

// --- MIDDLEWARE ---

app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));
app.use(express.json());

app.use(function (req, res, next) {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// --- HELPERS ---

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function loadTables() {
  try {
    var csvPath = path.join(__dirname, 'data', 'jogos.csv');
    if (!fs.existsSync(csvPath)) return [];
    var raw = fs.readFileSync(csvPath, 'utf-8');
    var csvParse = require('csv-parse/sync');
    return csvParse.parse(raw, { columns: true, skip_empty_lines: true, trim: true });
  } catch (err) {
    console.error('[SERVER] Load tables error:', err.message);
    return [];
  }
}

// --- MESSAGE BUFFER ---

var messageBuffers = {};

function bufferMessage(phone, message, callback) {
  try {
    if (!messageBuffers[phone]) {
      messageBuffers[phone] = { messages: [], timer: null };
    }

    messageBuffers[phone].messages.push(message);

    if (messageBuffers[phone].timer) {
      clearTimeout(messageBuffers[phone].timer);
    }

    messageBuffers[phone].timer = setTimeout(function () {
      var combined = messageBuffers[phone].messages.join('\n');
      delete messageBuffers[phone];
      callback(phone, combined);
    }, config.agent.bufferTimeout);
  } catch (err) {
    console.error('[SERVER] Buffer error:', err.message);
    callback(phone, message);
  }
}

// --- AUTH ROUTES ---

app.post('/api/auth/register', function (req, res) {
  try {
    var body = req.body || {};
    var email = body.email;
    var password = body.password;
    var name = body.name;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, senha e nome sao obrigatorios' });
    }

    var db = database.getDb();
    var existing = db.exec('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0 && existing[0].values.length > 0) {
      return res.status(409).json({ error: 'Email ja cadastrado' });
    }

    var password_hash = hashPassword(password);
    db.run('INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)', [email, password_hash, name]);
    database.save();

    var rows = db.exec('SELECT last_insert_rowid() as id');
    var id = rows[0].values[0][0];
    var user = { id: id, email: email, name: name, plan: 'free' };
    var token = auth.generateToken(user);

    return res.status(201).json({ token: token, user: user });
  } catch (err) {
    console.error('[AUTH] Register error:', err.message);
    return res.status(500).json({ error: 'Erro interno ao registrar' });
  }
});

app.post('/api/auth/login', function (req, res) {
  try {
    var body = req.body || {};
    var email = body.email;
    var password = body.password;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email e senha sao obrigatorios' });
    }

    var db = database.getDb();
    var result = db.exec('SELECT id, email, password_hash, name, plan FROM users WHERE email = ?', [email]);
    if (!result.length || !result[0].values.length) {
      return res.status(401).json({ error: 'Credenciais invalidas' });
    }

    var row = result[0].values[0];
    var cols = result[0].columns;
    var user = {};
    cols.forEach(function (c, i) { user[c] = row[i]; });

    var password_hash = hashPassword(password);
    if (user.password_hash !== password_hash) {
      return res.status(401).json({ error: 'Credenciais invalidas' });
    }

    var token = auth.generateToken(user);
    return res.json({
      token: token,
      user: { id: user.id, email: user.email, name: user.name, plan: user.plan },
    });
  } catch (err) {
    console.error('[AUTH] Login error:', err.message);
    return res.status(500).json({ error: 'Erro interno ao fazer login' });
  }
});

app.get('/api/auth/me', auth.authMiddleware, function (req, res) {
  try {
    var db = database.getDb();
    var result = db.exec('SELECT id, email, name, plan, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!result.length || !result[0].values.length) {
      return res.status(404).json({ error: 'Usuario nao encontrado' });
    }
    var row = result[0].values[0];
    var cols = result[0].columns;
    var user = {};
    cols.forEach(function (c, i) { user[c] = row[i]; });
    return res.json({ user: user });
  } catch (err) {
    console.error('[AUTH] Me error:', err.message);
    return res.status(500).json({ error: 'Erro interno' });
  }
});

// --- TABLES WITH FISH SCORE ---

app.get('/api/tables', function (req, res) {
  try {
    var tables = loadTables();
    var results = tables.map(function (table) {
      var fishData = knowledge.getFishScore(table.clube);
      return {
        clube: table.clube,
        app: table.app,
        rakeback: table.rakeback,
        traffic_stars: table.traffic_stars,
        stakes: table.stakes,
        modalidades: table.modalidades,
        club_id: table.club_id,
        fish_score: fishData.score || 0,
        fish_rating: fishData.rating || 'N/A',
      };
    });

    results.sort(function (a, b) {
      return b.fish_score - a.fish_score;
    });

    // Apply filters
    var filters = req.query;
    if (filters.app) {
      results = results.filter(function (r) {
        return r.app && r.app.toLowerCase().includes(filters.app.toLowerCase());
      });
    }
    if (filters.modalidade) {
      results = results.filter(function (r) {
        return r.modalidades && r.modalidades.toLowerCase().includes(filters.modalidade.toLowerCase());
      });
    }

    return res.json({ total: results.length, tables: results });
  } catch (err) {
    console.error('[SERVER] Tables error:', err.message);
    return res.status(500).json({ error: 'Erro ao carregar mesas' });
  }
});

// --- ALERTS ---

app.get('/api/alerts', auth.authMiddleware, function (req, res) {
  try {
    var db = database.getDb();
    var result = db.exec(
      'SELECT id, tipo, mensagem, lida, created_at FROM alertas WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
      [req.user.id]
    );
    if (!result.length || !result[0].values.length) {
      return res.json({ alerts: [], unread: 0 });
    }

    var cols = result[0].columns;
    var alerts = result[0].values.map(function (row) {
      var alert = {};
      cols.forEach(function (c, i) { alert[c] = row[i]; });
      return alert;
    });

    var unread = alerts.filter(function (a) { return !a.lida; }).length;
    return res.json({ alerts: alerts, unread: unread });
  } catch (err) {
    console.error('[SERVER] Alerts error:', err.message);
    return res.status(500).json({ error: 'Erro ao carregar alertas' });
  }
});

app.put('/api/alerts/:id/read', auth.authMiddleware, function (req, res) {
  try {
    var db = database.getDb();
    db.run('UPDATE alertas SET lida = 1 WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    database.save();
    return res.json({ success: true });
  } catch (err) {
    console.error('[SERVER] Mark read error:', err.message);
    return res.status(500).json({ error: 'Erro ao marcar alerta' });
  }
});

// --- PUSH NOTIFICATIONS ---

app.post('/api/push/subscribe', auth.authMiddleware, function (req, res) {
  try {
    if (!pushNotifications) return res.status(503).json({ error: 'Push nao disponivel' });
    var result = pushNotifications.subscribe(req.user.id, req.body);
    return res.json(result);
  } catch (err) {
    console.error('[SERVER] Push subscribe error:', err.message);
    return res.status(500).json({ error: 'Erro ao registrar push' });
  }
});

app.post('/api/push/unsubscribe', auth.authMiddleware, function (req, res) {
  try {
    if (!pushNotifications) return res.status(503).json({ error: 'Push nao disponivel' });
    var result = pushNotifications.unsubscribe(req.user.id);
    return res.json(result);
  } catch (err) {
    console.error('[SERVER] Push unsubscribe error:', err.message);
    return res.status(500).json({ error: 'Erro ao remover push' });
  }
});

// --- FAVORITES ---

app.get('/api/favorites', auth.authMiddleware, function (req, res) {
  try {
    var db = database.getDb();
    var result = db.exec(
      'SELECT id, clube_id, created_at FROM favoritos WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    if (!result.length || !result[0].values.length) {
      return res.json({ favorites: [] });
    }

    var cols = result[0].columns;
    var favorites = result[0].values.map(function (row) {
      var fav = {};
      cols.forEach(function (c, i) { fav[c] = row[i]; });
      return fav;
    });
    return res.json({ favorites: favorites });
  } catch (err) {
    console.error('[SERVER] Favorites error:', err.message);
    return res.status(500).json({ error: 'Erro ao carregar favoritos' });
  }
});

app.post('/api/favorites/:clubeId', auth.authMiddleware, function (req, res) {
  try {
    var db = database.getDb();
    var existing = db.exec(
      'SELECT id FROM favoritos WHERE user_id = ? AND clube_id = ?',
      [req.user.id, req.params.clubeId]
    );
    if (existing.length > 0 && existing[0].values.length > 0) {
      return res.json({ success: true, message: 'Ja favoritado' });
    }

    db.run(
      'INSERT INTO favoritos (user_id, clube_id) VALUES (?, ?)',
      [req.user.id, req.params.clubeId]
    );
    database.save();
    return res.status(201).json({ success: true });
  } catch (err) {
    console.error('[SERVER] Add favorite error:', err.message);
    return res.status(500).json({ error: 'Erro ao favoritar' });
  }
});

app.delete('/api/favorites/:clubeId', auth.authMiddleware, function (req, res) {
  try {
    var db = database.getDb();
    db.run(
      'DELETE FROM favoritos WHERE user_id = ? AND clube_id = ?',
      [req.user.id, req.params.clubeId]
    );
    database.save();
    return res.json({ success: true });
  } catch (err) {
    console.error('[SERVER] Remove favorite error:', err.message);
    return res.status(500).json({ error: 'Erro ao remover favorito' });
  }
});

// --- WHATSAPP WEBHOOK ---

app.get('/webhook/whatsapp', function (req, res) {
  try {
    var mode = req.query['hub.mode'];
    var token = req.query['hub.verify_token'];
    var challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === config.whatsapp.cloudApi.verifyToken) {
      console.log('[WEBHOOK] WhatsApp verified');
      return res.status(200).send(challenge);
    }
    return res.sendStatus(403);
  } catch (err) {
    console.error('[WEBHOOK] Verification error:', err.message);
    return res.sendStatus(500);
  }
});

app.post('/webhook/whatsapp', function (req, res) {
  try {
    res.sendStatus(200);

    var body = req.body;
    if (!body || !body.entry) return;

    body.entry.forEach(function (entry) {
      if (!entry.changes) return;
      entry.changes.forEach(function (change) {
        if (!change.value || !change.value.messages) return;
        change.value.messages.forEach(function (msg) {
          var phone = msg.from;
          var text = '';

          if (msg.type === 'text' && msg.text) {
            text = msg.text.body;
          } else if (msg.type === 'interactive' && msg.interactive) {
            text = (msg.interactive.button_reply && msg.interactive.button_reply.title) ||
                   (msg.interactive.list_reply && msg.interactive.list_reply.title) || '';
          } else {
            text = '[' + msg.type + ']';
          }

          if (!text || !phone) return;

          bufferMessage(phone, text, processIncomingMessage);
        });
      });
    });
  } catch (err) {
    console.error('[WEBHOOK] Error:', err.message);
  }
});

// --- PROCESS INCOMING MESSAGE ---

async function processIncomingMessage(phone, message) {
  try {
    if (!agent) {
      console.warn('[SERVER] Agent not loaded, skipping message from', phone);
      return;
    }

    var db = database.getDb();
    var existing = db.exec('SELECT phone FROM clientes WHERE phone = ?', [phone]);
    if (!existing.length || !existing[0].values.length) {
      db.run("INSERT INTO clientes (phone, status) VALUES (?, 'lead')", [phone]);
      database.save();
      eventBus.emitir('lead.novo', { phone: phone });
    }

    var history = agent.getConversationHistory(phone, 10);

    var response = await agent.processMessage(phone, message, {
      agentType: 'CLOSER',
      history: history,
    });

    console.log('[SERVER] Response for', phone, ':', response.substring(0, 80));
  } catch (err) {
    console.error('[SERVER] Process message error:', err.message);
    eventBus.emitir('agente.erro', { phone: phone, error: err.message });
  }
}

// --- SYSTEM STATUS ---

app.get('/api/status', function (req, res) {
  try {
    return res.json({
      version: 'Table Selection Mobile v1.0',
      status: 'running',
      port: PORT,
      uptime: Math.round(process.uptime()),
      memory_mb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      agents: {
        closer: true,
        support: true,
      },
      features: {
        fishScore: true,
        pushNotifications: !!pushNotifications,
        masterAgent: config.master.enabled,
        favorites: true,
        alerts: true,
      },
      events: eventBus.logs.length,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao obter status' });
  }
});

// --- STATIC FILES & SPA FALLBACK ---

var DIST = path.join(__dirname, 'dashboard', 'dist');
app.use(express.static(DIST));
app.use(express.static(path.join(__dirname, 'public')));

app.get('*', function (req, res) {
  try {
    var index = path.join(DIST, 'index.html');
    if (fs.existsSync(index)) {
      return res.sendFile(index);
    }
    return res.status(404).json({
      error: 'Dashboard nao encontrado. Execute: cd dashboard && npm run build',
    });
  } catch (err) {
    return res.status(500).json({ error: 'Erro interno' });
  }
});

// --- STARTUP ---

async function start() {
  try {
    console.log('\n  Table Selection Mobile v1.0');
    console.log('  ============================\n');

    // 1. Initialize database
    await database.init();
    console.log('  [OK] Database initialized');

    // 2. Load knowledge base
    knowledge.load();
    console.log('  [OK] Knowledge base loaded');

    // 3. Load agent module
    try {
      agent = require('./src/agent');
      console.log('  [OK] AI Agent loaded (2 agents: CLOSER, SUPPORT)');
    } catch (err) {
      console.warn('  [WARN] Agent not loaded:', err.message);
    }

    // 4. Initialize push notifications
    try {
      pushNotifications = require('./src/push-notifications');
      pushNotifications.init();
      console.log('  [OK] Push notifications initialized');
    } catch (err) {
      console.warn('  [WARN] Push not initialized:', err.message);
    }

    // 5. Start master agent
    try {
      masterAgent = require('./src/master-agent');
      masterAgent.start();
      console.log('  [OK] Master Agent started');
    } catch (err) {
      console.warn('  [WARN] Master agent not started:', err.message);
    }

    // 6. Start HTTP server
    app.listen(PORT, function () {
      console.log('\n  Server running on port ' + PORT);
      console.log('  http://localhost:' + PORT);
      console.log('  Webhook: http://localhost:' + PORT + '/webhook/whatsapp');
      console.log('');
    });
  } catch (err) {
    console.error('Failed to start:', err);
    process.exit(1);
  }
}

start();

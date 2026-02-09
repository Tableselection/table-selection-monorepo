// ═══════════════════════════════════════════════════════
// SERVER — Table Selection Pro v1.0
// Express server: auth, tables, webhooks, SSE alerts, SaaS
// Port 3002
// ═══════════════════════════════════════════════════════

require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const { parse } = require('csv-parse/sync');

const config = require('./config');
const { init: initDb, save: saveDb, getDb } = require('./src/database');
const { generateToken, authMiddleware, requirePlan } = require('./src/auth');
const knowledge = require('./src/knowledge');
const eventBus = require('./src/event-bus');
const saasRoutes = require('./src/saas-routes');

// Lazy-loaded modules (need DB first)
let agent = null;
let masterAgent = null;
let followUp = null;

const app = express();
const PORT = config.server.port;

// ─── SSE CLIENTS ───────────────────────────────────────

const sseClients = [];

function broadcastSSE(event, data) {
  try {
    var payload = 'event: ' + event + '\ndata: ' + JSON.stringify(data) + '\n\n';
    sseClients.forEach(function (client) {
      try {
        client.write(payload);
      } catch (e) { /* client disconnected */ }
    });
  } catch (err) {
    console.error('[SSE] Broadcast error:', err.message);
  }
}

// Forward events to SSE clients
eventBus.on('lead.novo', function (d) { broadcastSSE('lead', d); });
eventBus.on('master.alerta', function (d) { broadcastSSE('alert', d); });
eventBus.on('master.relatorio', function (d) { broadcastSSE('report', d); });
eventBus.on('followup.enviado', function (d) { broadcastSSE('followup', d); });
eventBus.on('agente.erro', function (d) { broadcastSSE('error', d); });

// ─── MIDDLEWARE ─────────────────────────────────────────

app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));

// Parse JSON for everything except Stripe webhook
app.use(function (req, res, next) {
  if (req.originalUrl === '/api/webhook/stripe') {
    next();
  } else {
    express.json()(req, res, next);
  }
});

// CORS
app.use(function (req, res, next) {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// ─── HELPERS ───────────────────────────────────────────

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function loadTables() {
  try {
    var csvPath = path.join(__dirname, 'data', 'jogos.csv');
    if (!fs.existsSync(csvPath)) return [];
    var raw = fs.readFileSync(csvPath, 'utf-8');
    return parse(raw, { columns: true, skip_empty_lines: true, trim: true });
  } catch (err) {
    console.error('[SERVER] Load tables error:', err.message);
    return [];
  }
}

// ─── MESSAGE BUFFER ────────────────────────────────────
// Buffer rapid messages for 8 seconds before processing

const messageBuffers = {};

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

// ─── AUTH ROUTES ───────────────────────────────────────

app.post('/api/auth/register', function (req, res) {
  try {
    var body = req.body || {};
    var email = body.email;
    var password = body.password;
    var name = body.name;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, senha e nome sao obrigatorios' });
    }

    var db = getDb();
    var existing = db.exec('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0 && existing[0].values.length > 0) {
      return res.status(409).json({ error: 'Email ja cadastrado' });
    }

    var password_hash = hashPassword(password);
    db.run('INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)', [email, password_hash, name]);
    saveDb();

    var rows = db.exec('SELECT last_insert_rowid() as id');
    var id = rows[0].values[0][0];
    var user = { id: id, email: email, name: name, plan: 'free' };
    var token = generateToken(user);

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

    var db = getDb();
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

    var token = generateToken(user);
    return res.json({
      token: token,
      user: { id: user.id, email: user.email, name: user.name, plan: user.plan },
    });
  } catch (err) {
    console.error('[AUTH] Login error:', err.message);
    return res.status(500).json({ error: 'Erro interno ao fazer login' });
  }
});

app.get('/api/auth/me', authMiddleware, function (req, res) {
  try {
    var db = getDb();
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

// ─── TABLE ROUTES ──────────────────────────────────────

app.get('/api/tables', function (req, res) {
  try {
    var tables = loadTables();
    var filters = req.query;
    for (var key in filters) {
      if (!filters[key]) continue;
      var filterValue = filters[key];
      tables = tables.filter(function (row) {
        var cell = row[key];
        if (cell === undefined) return true;
        return cell.toLowerCase().includes(filterValue.toLowerCase());
      });
    }
    return res.json({ total: tables.length, tables: tables });
  } catch (err) {
    console.error('[SERVER] Tables error:', err.message);
    return res.status(500).json({ error: 'Erro ao carregar mesas' });
  }
});

// Tables with fish score (Pro feature)
app.get('/api/tables/fish-score', authMiddleware, requirePlan('pro'), function (req, res) {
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
        fish_score: fishData.score || 0,
        fish_rating: fishData.rating || 'N/A',
        fish_breakdown: fishData.breakdown || {},
      };
    });

    // Sort by fish score descending
    results.sort(function (a, b) {
      return b.fish_score - a.fish_score;
    });

    return res.json({ total: results.length, tables: results });
  } catch (err) {
    console.error('[SERVER] Fish score error:', err.message);
    return res.status(500).json({ error: 'Erro ao calcular fish score' });
  }
});

// ─── PLANS ROUTE ───────────────────────────────────────

app.get('/api/plans', function (req, res) {
  try {
    var plans = [
      { name: 'Free', price: 0, features: ['Visualizar mesas', 'Filtros basicos'] },
      { name: 'Pro', price: 49, features: ['Fish Score', 'Alertas IA', '3 Agentes', 'Historico', 'Follow-up automatico'] },
      { name: 'VIP', price: 99, features: ['Tudo do Pro', '8 Agentes', 'Marketing IA', 'Suporte prioritario', 'API access'] },
    ];
    return res.json({ plans: plans });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao carregar planos' });
  }
});

// ─── CRM / LEADS ROUTES ───────────────────────────────

app.get('/api/leads', authMiddleware, requirePlan('pro'), function (req, res) {
  try {
    var db = getDb();
    var result = db.exec('SELECT * FROM clientes ORDER BY atualizado_em DESC LIMIT 100');
    if (!result.length) return res.json({ leads: [] });

    var cols = result[0].columns;
    var leads = result[0].values.map(function (row) {
      var lead = {};
      cols.forEach(function (c, i) { lead[c] = row[i]; });
      return lead;
    });
    return res.json({ total: leads.length, leads: leads });
  } catch (err) {
    console.error('[SERVER] Leads error:', err.message);
    return res.status(500).json({ error: 'Erro ao carregar leads' });
  }
});

// ─── SSE ALERTS ENDPOINT ───────────────────────────────

app.get('/api/events', authMiddleware, function (req, res) {
  try {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });

    res.write('event: connected\ndata: {"status":"connected"}\n\n');

    sseClients.push(res);

    req.on('close', function () {
      var idx = sseClients.indexOf(res);
      if (idx !== -1) sseClients.splice(idx, 1);
    });
  } catch (err) {
    console.error('[SSE] Connection error:', err.message);
    return res.status(500).json({ error: 'Erro na conexao SSE' });
  }
});

// ─── WHATSAPP WEBHOOK ──────────────────────────────────

// GET - Meta verification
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

// POST - Incoming messages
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

          // Check for admin commands
          if (phone === config.agent.adminPhone && text.startsWith('!')) {
            handleAdminCommand(phone, text);
            return;
          }

          // Buffer and process message
          bufferMessage(phone, text, processIncomingMessage);
        });
      });
    });
  } catch (err) {
    console.error('[WEBHOOK] Error:', err.message);
  }
});

// ─── ADMIN COMMANDS ────────────────────────────────────

function handleAdminCommand(phone, command) {
  try {
    var cmd = command.toLowerCase().trim();
    console.log('[ADMIN] Command:', cmd, 'from', phone);

    if (cmd === '!status') {
      var report = masterAgent ? masterAgent.generateReport() : { status: 'Master agent not started' };
      eventBus.emitir('admin.resposta', { phone: phone, data: report });
    } else if (cmd === '!leads') {
      var db = getDb();
      var result = db.exec('SELECT phone, nome, status FROM clientes ORDER BY atualizado_em DESC LIMIT 10');
      eventBus.emitir('admin.resposta', { phone: phone, data: result.length ? result[0].values : [] });
    } else if (cmd === '!logs') {
      var logs = eventBus.obterLogs(20);
      eventBus.emitir('admin.resposta', { phone: phone, data: logs });
    } else {
      eventBus.emitir('admin.resposta', { phone: phone, data: { message: 'Comando desconhecido: ' + cmd } });
    }
  } catch (err) {
    console.error('[ADMIN] Command error:', err.message);
  }
}

// ─── PROCESS INCOMING MESSAGE ──────────────────────────

async function processIncomingMessage(phone, message) {
  try {
    if (!agent) {
      console.warn('[SERVER] Agent not loaded, skipping message from', phone);
      return;
    }

    // Ensure contact exists in CRM
    var db = getDb();
    var existing = db.exec('SELECT phone FROM clientes WHERE phone = ?', [phone]);
    if (!existing.length || !existing[0].values.length) {
      db.run("INSERT INTO clientes (phone, status) VALUES (?, 'lead')", [phone]);
      saveDb();
      eventBus.emitir('lead.novo', { phone: phone });
    }

    // Get conversation history
    var history = agent.getConversationHistory(phone, 10);

    // Process with AI agent
    var response = await agent.processMessage(phone, message, {
      agentType: 'CLOSER',
      history: history,
    });

    console.log('[SERVER] Response for', phone, ':', response.substring(0, 80));

    // Broadcast response via SSE
    broadcastSSE('message', {
      phone: phone,
      direction: 'outgoing',
      text: response,
      timestamp: new Date().toISOString(),
    });

    // TODO: Send response via WhatsApp API
    // For now, the response is logged and broadcast via SSE
  } catch (err) {
    console.error('[SERVER] Process message error:', err.message);
    eventBus.emitir('agente.erro', { phone: phone, error: err.message });
  }
}

// ─── SYSTEM STATUS ─────────────────────────────────────

app.get('/api/status', function (req, res) {
  try {
    return res.json({
      version: 'Table Selection Pro v1.0',
      status: 'running',
      port: PORT,
      uptime: Math.round(process.uptime()),
      memory_mb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      agents: {
        closer: true,
        support: true,
        observer: true,
      },
      features: {
        fishScore: true,
        alerts: true,
        masterAgent: config.master.enabled,
        followUp: true,
        stripe: !!config.stripe.secretKey,
      },
      events: eventBus.logs.length,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao obter status' });
  }
});

// ─── SAAS ROUTES ───────────────────────────────────────

app.use(saasRoutes);

// ─── STATIC FILES & SPA FALLBACK ──────────────────────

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

// ─── STARTUP ───────────────────────────────────────────

async function start() {
  try {
    console.log('\n  Table Selection Pro v1.0');
    console.log('  ========================\n');

    // 1. Initialize database
    await initDb();
    console.log('  [OK] Database initialized');

    // 2. Load knowledge base
    knowledge.load();
    console.log('  [OK] Knowledge base loaded');

    // 3. Load agent module
    try {
      agent = require('./src/agent');
      console.log('  [OK] AI Agent loaded (3 agents: CLOSER, SUPPORT, OBSERVER)');
    } catch (err) {
      console.warn('  [WARN] Agent not loaded:', err.message);
    }

    // 4. Start master agent
    try {
      masterAgent = require('./src/master-agent');
      masterAgent.start();
      console.log('  [OK] Master Agent started (autonomy: ' + config.master.autonomyLevel + ')');
    } catch (err) {
      console.warn('  [WARN] Master agent not started:', err.message);
    }

    // 5. Start follow-up system
    try {
      followUp = require('./src/follow-up');
      followUp.start();
      console.log('  [OK] Follow-up system started');
    } catch (err) {
      console.warn('  [WARN] Follow-up not started:', err.message);
    }

    // 6. Start HTTP server
    app.listen(PORT, function () {
      console.log('\n  Server running on port ' + PORT);
      console.log('  http://localhost:' + PORT);
      console.log('  Webhook: http://localhost:' + PORT + '/webhook/whatsapp');
      console.log('  SSE: http://localhost:' + PORT + '/api/events');
      console.log('');
    });
  } catch (err) {
    console.error('Failed to start:', err);
    process.exit(1);
  }
}

start();

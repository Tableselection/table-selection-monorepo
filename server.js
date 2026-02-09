// ═══════════════════════════════════════════════════════
// SERVER — Table Selection Enterprise v1.0
// Multi-tenant, 8 agents, team management, marketing,
// white-label, content calendar, org settings
// Port 3003
// ═══════════════════════════════════════════════════════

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
var saasRoutes = require('./src/saas-routes');

// Lazy-loaded modules (need DB first)
var agent = null;
var masterAgent = null;
var followUp = null;
var teamManager = null;
var marketingEngine = null;
var contentCalendar = null;

var app = express();
var PORT = config.server.port;

// ─── SSE CLIENTS ───────────────────────────────────────

var sseClients = [];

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
eventBus.on('team.membro_adicionado', function (d) { broadcastSSE('team', d); });
eventBus.on('team.bankroll_update', function (d) { broadcastSSE('team_update', d); });
eventBus.on('post.gerado', function (d) { broadcastSSE('marketing', d); });

// ─── MIDDLEWARE ─────────────────────────────────────────

app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));

// Parse JSON for everything except Stripe webhook
app.use(function (req, res, next) {
  if (req.originalUrl === '/api/webhook/stripe') {
    next();
  } else {
    express.json({ limit: '10mb' })(req, res, next);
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
  try {
    return crypto.createHash('sha256').update(password).digest('hex');
  } catch (err) {
    console.error('[SERVER] Hash error:', err.message);
    return '';
  }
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

// Extract org_id from authenticated user (multi-tenant)
function getOrgId(req) {
  try {
    if (req.user && req.user.org_id) return req.user.org_id;
    return 1; // Default org
  } catch (err) {
    return 1;
  }
}

// ─── MESSAGE BUFFER ────────────────────────────────────
// Buffer rapid messages for 8 seconds before processing

var messageBuffers = {};

function bufferMessage(phone, message, orgId, callback) {
  try {
    var key = orgId + ':' + phone;
    if (!messageBuffers[key]) {
      messageBuffers[key] = { messages: [], timer: null, orgId: orgId };
    }

    messageBuffers[key].messages.push(message);

    if (messageBuffers[key].timer) {
      clearTimeout(messageBuffers[key].timer);
    }

    messageBuffers[key].timer = setTimeout(function () {
      var combined = messageBuffers[key].messages.join('\n');
      var oid = messageBuffers[key].orgId;
      delete messageBuffers[key];
      callback(phone, combined, oid);
    }, config.agent.bufferTimeout);
  } catch (err) {
    console.error('[SERVER] Buffer error:', err.message);
    callback(phone, message, orgId);
  }
}

// ─── AUTH ROUTES ───────────────────────────────────────

app.post('/api/auth/register', function (req, res) {
  try {
    var body = req.body || {};
    var email = body.email;
    var password = body.password;
    var name = body.name;
    var orgName = body.org_name;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, senha e nome sao obrigatorios' });
    }

    var db = database.getDb();
    if (!db) return res.status(500).json({ error: 'Database nao disponivel' });

    var existing = db.exec('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0 && existing[0].values.length > 0) {
      return res.status(409).json({ error: 'Email ja cadastrado' });
    }

    // Create organization if org_name provided
    var orgId = 1;
    if (orgName) {
      var slug = orgName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
      db.run("INSERT INTO organizations (name, slug, plan) VALUES (?, ?, 'enterprise')", [orgName, slug]);
      var orgResult = db.exec('SELECT last_insert_rowid() as id');
      if (orgResult.length > 0) orgId = orgResult[0].values[0][0];
      database.save();
    }

    var passwordHash = hashPassword(password);
    db.run(
      'INSERT INTO users (org_id, email, password_hash, name, role) VALUES (?, ?, ?, ?, ?)',
      [orgId, email, passwordHash, name, 'admin']
    );
    database.save();

    var rows = db.exec('SELECT last_insert_rowid() as id');
    var id = rows[0].values[0][0];
    var user = { id: id, email: email, name: name, role: 'admin', org_id: orgId, plan: 'enterprise' };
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
    if (!db) return res.status(500).json({ error: 'Database nao disponivel' });

    var result = db.exec(
      'SELECT u.id, u.email, u.password_hash, u.name, u.role, u.org_id, o.plan ' +
      'FROM users u LEFT JOIN organizations o ON u.org_id = o.id WHERE u.email = ?',
      [email]
    );
    if (!result.length || !result[0].values.length) {
      return res.status(401).json({ error: 'Credenciais invalidas' });
    }

    var row = result[0].values[0];
    var cols = result[0].columns;
    var user = {};
    cols.forEach(function (c, i) { user[c] = row[i]; });

    var passwordHash = hashPassword(password);
    if (user.password_hash !== passwordHash) {
      return res.status(401).json({ error: 'Credenciais invalidas' });
    }

    var token = auth.generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      org_id: user.org_id,
      plan: user.plan || 'enterprise',
    });

    return res.json({
      token: token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role, org_id: user.org_id, plan: user.plan },
    });
  } catch (err) {
    console.error('[AUTH] Login error:', err.message);
    return res.status(500).json({ error: 'Erro interno ao fazer login' });
  }
});

app.get('/api/auth/me', auth.authMiddleware, function (req, res) {
  try {
    var user = database.get(
      'SELECT u.id, u.email, u.name, u.role, u.org_id, u.created_at, o.name as org_name, o.plan ' +
      'FROM users u LEFT JOIN organizations o ON u.org_id = o.id WHERE u.id = ?',
      [req.user.id]
    );
    if (!user) {
      return res.status(404).json({ error: 'Usuario nao encontrado' });
    }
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

app.get('/api/tables/fish-score', auth.authMiddleware, function (req, res) {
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
      { name: 'Enterprise', price: 199, features: ['Tudo do Pro', '8 Agentes', 'Marketing IA', 'Team Management', 'White-label', 'Content Calendar', 'Multi-tenant'] },
    ];
    return res.json({ plans: plans });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao carregar planos' });
  }
});

// ─── CRM / LEADS ROUTES ───────────────────────────────

app.get('/api/leads', auth.authMiddleware, function (req, res) {
  try {
    var orgId = getOrgId(req);
    var leads = database.all(
      'SELECT * FROM clientes WHERE org_id = ? ORDER BY atualizado_em DESC LIMIT 100',
      [orgId]
    );
    return res.json({ total: leads.length, leads: leads });
  } catch (err) {
    console.error('[SERVER] Leads error:', err.message);
    return res.status(500).json({ error: 'Erro ao carregar leads' });
  }
});

app.get('/api/leads/:phone', auth.authMiddleware, function (req, res) {
  try {
    var orgId = getOrgId(req);
    var lead = database.get(
      'SELECT * FROM clientes WHERE phone = ? AND org_id = ?',
      [req.params.phone, orgId]
    );
    if (!lead) return res.status(404).json({ error: 'Lead nao encontrado' });
    return res.json({ lead: lead });
  } catch (err) {
    console.error('[SERVER] Lead detail error:', err.message);
    return res.status(500).json({ error: 'Erro ao buscar lead' });
  }
});

// ─── ADMIN PANEL DATA (5 tabs) ─────────────────────────

app.get('/api/admin/dashboard', auth.authMiddleware, auth.requireRole(['admin', 'manager']), function (req, res) {
  try {
    var orgId = getOrgId(req);
    var db = database.getDb();
    if (!db) return res.status(500).json({ error: 'Database nao disponivel' });

    var dashboard = {
      overview: { leads: 0, conversations: 0, team_members: 0, marketing_items: 0 },
      crm: { leads_by_status: {} },
      team: {},
      marketing: { pending: 0, published: 0 },
      system: {
        uptime: Math.round(process.uptime()),
        memory_mb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        events: eventBus.logs.length,
      },
    };

    // Tab 1: Overview
    try {
      var leadsCount = db.exec('SELECT COUNT(*) FROM clientes WHERE org_id = ?', [orgId]);
      if (leadsCount.length > 0) dashboard.overview.leads = leadsCount[0].values[0][0];
    } catch (e) { /* ignore */ }

    try {
      var convCount = db.exec('SELECT COUNT(*) FROM conversas WHERE org_id = ?', [orgId]);
      if (convCount.length > 0) dashboard.overview.conversations = convCount[0].values[0][0];
    } catch (e) { /* ignore */ }

    try {
      var teamCount = db.exec('SELECT COUNT(*) FROM team_members WHERE org_id = ?', [orgId]);
      if (teamCount.length > 0) dashboard.overview.team_members = teamCount[0].values[0][0];
    } catch (e) { /* ignore */ }

    try {
      var mkCount = db.exec('SELECT COUNT(*) FROM marketing_content WHERE org_id = ?', [orgId]);
      if (mkCount.length > 0) dashboard.overview.marketing_items = mkCount[0].values[0][0];
    } catch (e) { /* ignore */ }

    // Tab 2: CRM
    try {
      var leadsByStatus = db.exec('SELECT status, COUNT(*) FROM clientes WHERE org_id = ? GROUP BY status', [orgId]);
      if (leadsByStatus.length > 0) {
        leadsByStatus[0].values.forEach(function (row) {
          dashboard.crm.leads_by_status[row[0] || 'unknown'] = row[1];
        });
      }
    } catch (e) { /* ignore */ }

    // Tab 3: Team
    try {
      if (teamManager) {
        dashboard.team = teamManager.getTeamStats(orgId);
      }
    } catch (e) { /* ignore */ }

    // Tab 4: Marketing
    try {
      var pendingMk = db.exec("SELECT COUNT(*) FROM marketing_content WHERE org_id = ? AND status IN ('rascunho', 'pendente_aprovacao')", [orgId]);
      if (pendingMk.length > 0) dashboard.marketing.pending = pendingMk[0].values[0][0];
    } catch (e) { /* ignore */ }

    try {
      var pubMk = db.exec("SELECT COUNT(*) FROM marketing_content WHERE org_id = ? AND status = 'publicado'", [orgId]);
      if (pubMk.length > 0) dashboard.marketing.published = pubMk[0].values[0][0];
    } catch (e) { /* ignore */ }

    return res.json(dashboard);
  } catch (err) {
    console.error('[SERVER] Admin dashboard error:', err.message);
    return res.status(500).json({ error: 'Erro ao carregar dashboard admin' });
  }
});

// ─── SSE ALERTS ENDPOINT ───────────────────────────────

app.get('/api/events', auth.authMiddleware, function (req, res) {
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
      try {
        if (!entry.changes) return;
        entry.changes.forEach(function (change) {
          try {
            if (!change.value || !change.value.messages) return;
            change.value.messages.forEach(function (msg) {
              try {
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

                // Default org for webhook messages
                var orgId = 1;
                bufferMessage(phone, text, orgId, processIncomingMessage);
              } catch (msgErr) {
                console.error('[WEBHOOK] Message processing error:', msgErr.message);
              }
            });
          } catch (changeErr) {
            console.error('[WEBHOOK] Change processing error:', changeErr.message);
          }
        });
      } catch (entryErr) {
        console.error('[WEBHOOK] Entry processing error:', entryErr.message);
      }
    });
  } catch (err) {
    console.error('[WEBHOOK] Error:', err.message);
  }
});

// ─── TELEGRAM WEBHOOK ──────────────────────────────────

app.post('/webhook/telegram', function (req, res) {
  try {
    res.sendStatus(200);
    var body = req.body;
    if (!body || !body.message || !body.message.text) return;

    var chatId = String(body.message.chat.id);
    var text = body.message.text;
    var orgId = 1;

    console.log('[TELEGRAM] Message from', chatId, ':', text.substring(0, 50));

    bufferMessage(chatId, text, orgId, processIncomingMessage);
  } catch (err) {
    console.error('[TELEGRAM] Webhook error:', err.message);
  }
});

// ─── INSTAGRAM WEBHOOK ─────────────────────────────────

app.get('/webhook/instagram', function (req, res) {
  try {
    var mode = req.query['hub.mode'];
    var token = req.query['hub.verify_token'];
    var challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === config.whatsapp.cloudApi.verifyToken) {
      return res.status(200).send(challenge);
    }
    return res.sendStatus(403);
  } catch (err) {
    return res.sendStatus(500);
  }
});

app.post('/webhook/instagram', function (req, res) {
  try {
    res.sendStatus(200);
    var body = req.body;
    if (!body || !body.entry) return;

    body.entry.forEach(function (entry) {
      try {
        if (!entry.messaging) return;
        entry.messaging.forEach(function (msg) {
          try {
            if (!msg.message || !msg.message.text) return;
            var senderId = String(msg.sender.id);
            var text = msg.message.text;
            var orgId = 1;

            console.log('[INSTAGRAM] Message from', senderId, ':', text.substring(0, 50));
            bufferMessage(senderId, text, orgId, processIncomingMessage);
          } catch (msgErr) {
            console.error('[INSTAGRAM] Message error:', msgErr.message);
          }
        });
      } catch (entryErr) {
        console.error('[INSTAGRAM] Entry error:', entryErr.message);
      }
    });
  } catch (err) {
    console.error('[INSTAGRAM] Webhook error:', err.message);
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
      var leads = database.all('SELECT phone, nome, status FROM clientes ORDER BY atualizado_em DESC LIMIT 10');
      eventBus.emitir('admin.resposta', { phone: phone, data: leads });
    } else if (cmd === '!team') {
      var team = teamManager ? teamManager.getTeamStats(1) : { error: 'Team manager not loaded' };
      eventBus.emitir('admin.resposta', { phone: phone, data: team });
    } else if (cmd === '!marketing') {
      var pending = contentCalendar ? contentCalendar.getApprovalQueue(1) : [];
      eventBus.emitir('admin.resposta', { phone: phone, data: { pending_items: pending.length, items: pending } });
    } else if (cmd === '!logs') {
      var logs = eventBus.obterLogs(20);
      eventBus.emitir('admin.resposta', { phone: phone, data: logs });
    } else if (cmd.startsWith('!aprovar ')) {
      var contentId = parseInt(cmd.replace('!aprovar ', ''), 10);
      if (contentCalendar && contentId) {
        var result = contentCalendar.approvePost(contentId);
        eventBus.emitir('admin.resposta', { phone: phone, data: result });
      }
    } else {
      eventBus.emitir('admin.resposta', {
        phone: phone,
        data: {
          message: 'Comandos: !status, !leads, !team, !marketing, !logs, !aprovar [id]',
        },
      });
    }
  } catch (err) {
    console.error('[ADMIN] Command error:', err.message);
  }
}

// ─── PROCESS INCOMING MESSAGE ──────────────────────────

async function processIncomingMessage(phone, message, orgId) {
  try {
    if (!agent) {
      console.warn('[SERVER] Agent not loaded, skipping message from', phone);
      return;
    }

    var db = database.getDb();
    if (!db) return;

    var oid = orgId || 1;

    // Ensure contact exists in CRM
    var existing = db.exec('SELECT phone FROM clientes WHERE phone = ? AND org_id = ?', [phone, oid]);
    if (!existing.length || !existing[0].values.length) {
      db.run("INSERT INTO clientes (phone, org_id, status) VALUES (?, ?, 'lead')", [phone, oid]);
      database.save();
      eventBus.emitir('lead.novo', { phone: phone, org_id: oid });
    }

    // Get conversation history
    var history = agent.getConversationHistory(phone, 10, oid);

    // Process with AI agent
    var response = await agent.processMessage(phone, message, {
      agentType: 'CLOSER',
      history: history,
      orgId: oid,
    });

    console.log('[SERVER] Response for', phone, ':', response.substring(0, 80));

    // Broadcast response via SSE
    broadcastSSE('message', {
      phone: phone,
      direction: 'outgoing',
      text: response,
      org_id: oid,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[SERVER] Process message error:', err.message);
    eventBus.emitir('agente.erro', { phone: phone, error: err.message });
  }
}

// ─── SYSTEM STATUS ─────────────────────────────────────

app.get('/api/status', function (req, res) {
  try {
    return res.json({
      version: 'Table Selection Enterprise v1.0',
      status: 'running',
      port: PORT,
      uptime: Math.round(process.uptime()),
      memory_mb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      agents: {
        closer: true,
        support: true,
        observer: true,
        admin: true,
        marketing: true,
        financeiro: true,
        analista: true,
        onboarding: true,
      },
      features: {
        fishScore: true,
        alerts: true,
        masterAgent: config.master.enabled,
        followUp: config.followUp.enabled,
        teamManagement: true,
        marketingEngine: true,
        contentCalendar: true,
        whiteLabel: config.organization.whiteLabelEnabled,
        multiTenant: true,
        stripe: !!config.stripe.secretKey,
      },
      events: eventBus.logs.length,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao obter status' });
  }
});

// ─── NOTIFICATIONS ROUTE ───────────────────────────────

app.get('/api/notifications', auth.authMiddleware, function (req, res) {
  try {
    var orgId = getOrgId(req);
    var notifs = database.all(
      'SELECT * FROM notificacoes WHERE org_id = ? AND lida = 0 ORDER BY criado_em DESC LIMIT 20',
      [orgId]
    );
    return res.json({ total: notifs.length, notifications: notifs });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao carregar notificacoes' });
  }
});

app.put('/api/notifications/:id/read', auth.authMiddleware, function (req, res) {
  try {
    var db = database.getDb();
    if (db) {
      db.run('UPDATE notificacoes SET lida = 1 WHERE id = ?', [parseInt(req.params.id, 10)]);
      database.save();
    }
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao marcar notificacao' });
  }
});

// ─── LOGS ROUTE ────────────────────────────────────────

app.get('/api/logs', auth.authMiddleware, auth.requireRole(['admin']), function (req, res) {
  try {
    var orgId = getOrgId(req);
    var logs = database.all(
      'SELECT * FROM logs_agente WHERE org_id = ? ORDER BY timestamp DESC LIMIT 50',
      [orgId]
    );
    return res.json({ total: logs.length, logs: logs });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao carregar logs' });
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
    console.log('\n  Table Selection Enterprise v1.0');
    console.log('  ================================\n');

    // 1. Initialize database
    await database.init();
    console.log('  [OK] Database initialized (multi-tenant)');

    // 2. Load knowledge base
    knowledge.load();
    console.log('  [OK] Knowledge base loaded');

    // 3. Load agent module
    try {
      agent = require('./src/agent');
      console.log('  [OK] AI Agent loaded (8 agents: CLOSER, SUPPORT, OBSERVER, ADMIN, MARKETING, FINANCEIRO, ANALISTA, ONBOARDING)');
    } catch (err) {
      console.warn('  [WARN] Agent not loaded:', err.message);
    }

    // 4. Start master agent
    try {
      masterAgent = require('./src/master-agent');
      masterAgent.start();
      console.log('  [OK] Master Agent v2.0 started (autonomy: ' + config.master.autonomyLevel + ')');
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

    // 6. Load team manager
    try {
      teamManager = require('./src/team-manager');
      console.log('  [OK] Team Manager loaded');
    } catch (err) {
      console.warn('  [WARN] Team manager not loaded:', err.message);
    }

    // 7. Load marketing engine
    try {
      marketingEngine = require('./src/marketing-engine');
      console.log('  [OK] Marketing Engine loaded (30 themes)');
    } catch (err) {
      console.warn('  [WARN] Marketing engine not loaded:', err.message);
    }

    // 8. Load content calendar
    try {
      contentCalendar = require('./src/content-calendar');
      console.log('  [OK] Content Calendar loaded (14 posts/week)');
    } catch (err) {
      console.warn('  [WARN] Content calendar not loaded:', err.message);
    }

    // 9. Create default organization if none exists
    try {
      var db = database.getDb();
      if (db) {
        var orgCount = db.exec('SELECT COUNT(*) FROM organizations');
        if (orgCount.length > 0 && orgCount[0].values[0][0] === 0) {
          db.run(
            "INSERT INTO organizations (name, slug, plan) VALUES (?, ?, 'enterprise')",
            [config.organization.name, 'default']
          );
          database.save();
          console.log('  [OK] Default organization created');
        }
      }
    } catch (err) {
      console.warn('  [WARN] Default org creation:', err.message);
    }

    // 10. Start HTTP server
    app.listen(PORT, function () {
      console.log('\n  Server running on port ' + PORT);
      console.log('  http://localhost:' + PORT);
      console.log('  Webhook: http://localhost:' + PORT + '/webhook/whatsapp');
      console.log('  Telegram: http://localhost:' + PORT + '/webhook/telegram');
      console.log('  Instagram: http://localhost:' + PORT + '/webhook/instagram');
      console.log('  SSE: http://localhost:' + PORT + '/api/events');
      console.log('  Admin: http://localhost:' + PORT + '/api/admin/dashboard');
      console.log('');
    });
  } catch (err) {
    console.error('Failed to start:', err);
    process.exit(1);
  }
}

start();

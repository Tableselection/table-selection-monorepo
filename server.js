require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const { v4: uuidv4 } = require('uuid');
const config = require('./config');
const db = require('./src/database');
const auth = require('./src/auth');
const { rateLimiter } = require('./src/rate-limiter');
const webhookManager = require('./src/webhook-manager');
const { getOpenApiSpec } = require('./src/api-docs');
const knowledge = require('./src/knowledge');

const app = express();

// ── Middleware ────────────────────────────────────────────
app.use(helmet());
app.use(morgan('combined'));
app.use(express.json({ limit: '1mb' }));

// CORS for API consumers
app.use(function(req, res, next) {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key');
  res.set('Access-Control-Expose-Headers', 'X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset');
  if (req.method === 'OPTIONS') return res.status(204).end();
  next();
});

// Request timing + logging middleware
app.use(function(req, res, next) {
  req._startTime = Date.now();
  res.on('finish', function() {
    try {
      if (req.apiKey) {
        const elapsed = Date.now() - req._startTime;
        db.run(
          'INSERT INTO request_logs (api_key_id, method, path, status_code, response_time_ms) VALUES (?, ?, ?, ?, ?)',
          [req.apiKey.id, req.method, req.path, res.statusCode, elapsed]
        );
      }
    } catch (e) {
      // Non-critical logging
    }
  });
  next();
});

// ══════════════════════════════════════════════════════════
// ROOT
// ══════════════════════════════════════════════════════════

app.get('/', function(req, res) {
  try {
    res.json({
      name: config.api.name,
      version: config.api.version,
      description: config.api.description,
      endpoints: {
        docs: '/api/v1/docs',
        tables: '/api/v1/tables',
        best_tables: '/api/v1/tables/best',
        analytics: '/api/v1/analytics/clubs',
        register: '/api/v1/auth/register',
        login: '/api/v1/auth/login',
        webhooks: '/api/v1/webhooks',
      },
      status: 'online',
    });
  } catch (err) {
    res.status(500).json({ error: 'Internal error' });
  }
});

// ══════════════════════════════════════════════════════════
// DOCS
// ══════════════════════════════════════════════════════════

app.get('/api/v1/docs', function(req, res) {
  try {
    res.json(getOpenApiSpec());
  } catch (err) {
    res.status(500).json({ error: 'Could not generate docs' });
  }
});

// ══════════════════════════════════════════════════════════
// AUTH — ACCOUNT MANAGEMENT (JWT)
// ══════════════════════════════════════════════════════════

// POST /api/v1/auth/register — create developer account
app.post('/api/v1/auth/register', function(req, res) {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if user exists
    const existing = db.get('SELECT id FROM api_users WHERE email = ?', [email]);
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const id = uuidv4();
    const passwordHash = auth.hashPassword(password);

    db.run(
      'INSERT INTO api_users (id, email, password_hash, name, plan) VALUES (?, ?, ?, ?, ?)',
      [id, email, passwordHash, name || '', 'free']
    );

    const user = { id: id, email: email, name: name || '', plan: 'free' };
    const token = auth.generateToken(user);

    res.status(201).json({
      token: token,
      user: { id: user.id, email: user.email, name: user.name, plan: user.plan },
    });
  } catch (err) {
    console.error('[AUTH] Register error:', err.message);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/v1/auth/login — get JWT
app.post('/api/v1/auth/login', function(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = db.get('SELECT * FROM api_users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!auth.verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = auth.generateToken(user);

    res.json({
      token: token,
      user: { id: user.id, email: user.email, name: user.name, plan: user.plan },
    });
  } catch (err) {
    console.error('[AUTH] Login error:', err.message);
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST /api/v1/auth/api-keys — generate API key (JWT auth)
app.post('/api/v1/auth/api-keys', auth.jwtAuth, function(req, res) {
  try {
    const { name, scopes } = req.body;
    const apiKey = auth.generateApiKey(req.userId, name || 'default', scopes);
    res.status(201).json(apiKey);
  } catch (err) {
    console.error('[AUTH] API key create error:', err.message);
    res.status(500).json({ error: 'Could not generate API key' });
  }
});

// GET /api/v1/auth/api-keys — list API keys (JWT auth)
app.get('/api/v1/auth/api-keys', auth.jwtAuth, function(req, res) {
  try {
    const keys = db.all(
      'SELECT id, name, scopes, rate_limit, active, created_at, last_used_at FROM api_keys WHERE user_id = ?',
      [req.userId]
    );
    const result = keys.map(function(k) {
      try { k.scopes = JSON.parse(k.scopes || '[]'); } catch (e) { k.scopes = []; }
      k.active = Boolean(k.active);
      return k;
    });
    res.json({ api_keys: result });
  } catch (err) {
    console.error('[AUTH] List keys error:', err.message);
    res.status(500).json({ error: 'Could not list API keys' });
  }
});

// DELETE /api/v1/auth/api-keys/:id — revoke key (JWT auth)
app.delete('/api/v1/auth/api-keys/:id', auth.jwtAuth, function(req, res) {
  try {
    const key = db.get('SELECT id FROM api_keys WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
    if (!key) {
      return res.status(404).json({ error: 'API key not found' });
    }
    db.run('UPDATE api_keys SET active = 0 WHERE id = ?', [req.params.id]);
    res.json({ message: 'API key revoked', id: req.params.id });
  } catch (err) {
    console.error('[AUTH] Revoke key error:', err.message);
    res.status(500).json({ error: 'Could not revoke API key' });
  }
});

// ══════════════════════════════════════════════════════════
// TABLES (API key + rate limit)
// ══════════════════════════════════════════════════════════

// GET /api/v1/tables — list tables with filters
app.get('/api/v1/tables', auth.apiKeyAuth, rateLimiter, function(req, res) {
  try {
    const { app: appFilter, stakes, modalidade, min_rakeback, limit, offset } = req.query;
    const maxLimit = Math.min(parseInt(limit, 10) || 50, 200);
    const skip = parseInt(offset, 10) || 0;

    let results = knowledge.filter({
      app: appFilter,
      stakes: stakes,
      modalidade: modalidade,
      min_rakeback: min_rakeback,
    });

    // Add fish score
    results = results.map(function(c) {
      return Object.assign({}, c, { fish_score: knowledge.fishScore(c) });
    });

    const total = results.length;
    const paged = results.slice(skip, skip + maxLimit);

    res.json({
      tables: paged,
      total: total,
      limit: maxLimit,
      offset: skip,
    });
  } catch (err) {
    console.error('[API] Tables list error:', err.message);
    res.status(500).json({ error: 'Could not list tables' });
  }
});

// GET /api/v1/tables/best — top tables by fish score
app.get('/api/v1/tables/best', auth.apiKeyAuth, rateLimiter, function(req, res) {
  try {
    const { app: appFilter, modalidade, limit } = req.query;
    const maxLimit = Math.min(parseInt(limit, 10) || 10, 50);

    const recommended = knowledge.recommend({
      app: appFilter,
      modalidade: modalidade,
    });

    res.json({
      tables: recommended.slice(0, maxLimit),
      total: recommended.length,
    });
  } catch (err) {
    console.error('[API] Best tables error:', err.message);
    res.status(500).json({ error: 'Could not get best tables' });
  }
});

// GET /api/v1/tables/:id — table details by club_id
app.get('/api/v1/tables/:id', auth.apiKeyAuth, rateLimiter, function(req, res) {
  try {
    const club = knowledge.getById(req.params.id);
    if (!club) {
      return res.status(404).json({ error: 'Table not found', club_id: req.params.id });
    }
    const enriched = Object.assign({}, club, { fish_score: knowledge.fishScore(club) });
    res.json(enriched);
  } catch (err) {
    console.error('[API] Table detail error:', err.message);
    res.status(500).json({ error: 'Could not get table details' });
  }
});

// ══════════════════════════════════════════════════════════
// ANALYTICS (API key + rate limit)
// ══════════════════════════════════════════════════════════

// GET /api/v1/analytics/clubs — stats per club
app.get('/api/v1/analytics/clubs', auth.apiKeyAuth, rateLimiter, function(req, res) {
  try {
    const allClubs = knowledge.getAll();
    const stats = allClubs.map(function(c) {
      return {
        club_id: c.club_id,
        clube: c.clube,
        app: c.app,
        rakeback: c.rakeback,
        traffic_stars: c.traffic_stars,
        fish_score: knowledge.fishScore(c),
        modalities_count: [c.nlh, c.plo4, c.plo5, c.plo6, c.ofc, c.mtt, c.hu].filter(Boolean).length,
      };
    });

    stats.sort(function(a, b) { return b.fish_score - a.fish_score; });

    res.json({
      clubs: stats,
      total: stats.length,
    });
  } catch (err) {
    console.error('[API] Analytics clubs error:', err.message);
    res.status(500).json({ error: 'Could not get club analytics' });
  }
});

// GET /api/v1/analytics/apps — stats per platform
app.get('/api/v1/analytics/apps', auth.apiKeyAuth, rateLimiter, function(req, res) {
  try {
    const allClubs = knowledge.getAll();
    const appsMap = {};

    for (var i = 0; i < allClubs.length; i++) {
      var c = allClubs[i];
      if (!appsMap[c.app]) {
        appsMap[c.app] = { app: c.app, total_clubs: 0, total_traffic: 0, total_fish_score: 0, modalities: {} };
      }
      appsMap[c.app].total_clubs++;
      appsMap[c.app].total_traffic += c.traffic_stars;
      appsMap[c.app].total_fish_score += knowledge.fishScore(c);

      var mods = ['nlh', 'plo4', 'plo5', 'plo6', 'ofc', 'mtt', 'hu'];
      for (var j = 0; j < mods.length; j++) {
        if (c[mods[j]]) {
          appsMap[c.app].modalities[mods[j]] = (appsMap[c.app].modalities[mods[j]] || 0) + 1;
        }
      }
    }

    var apps = Object.values(appsMap).map(function(a) {
      return {
        app: a.app,
        total_clubs: a.total_clubs,
        avg_traffic: Math.round((a.total_traffic / a.total_clubs) * 10) / 10,
        avg_fish_score: Math.round((a.total_fish_score / a.total_clubs) * 10) / 10,
        modalities: a.modalities,
      };
    });

    apps.sort(function(a, b) { return b.total_clubs - a.total_clubs; });

    res.json({ apps: apps });
  } catch (err) {
    console.error('[API] Analytics apps error:', err.message);
    res.status(500).json({ error: 'Could not get app analytics' });
  }
});

// GET /api/v1/analytics/trends — time-based trends
app.get('/api/v1/analytics/trends', auth.apiKeyAuth, rateLimiter, function(req, res) {
  try {
    // Request logs over time
    var requestsPerDay = db.all(
      "SELECT date(created_at) as day, COUNT(*) as requests FROM request_logs WHERE created_at > datetime('now', '-30 days') GROUP BY date(created_at) ORDER BY day ASC"
    );

    var topEndpoints = db.all(
      "SELECT path, COUNT(*) as hits, AVG(response_time_ms) as avg_response_ms FROM request_logs WHERE created_at > datetime('now', '-7 days') GROUP BY path ORDER BY hits DESC LIMIT 10"
    );

    var errorRate = db.all(
      "SELECT date(created_at) as day, COUNT(*) as total, SUM(CASE WHEN status_code >= 400 THEN 1 ELSE 0 END) as errors FROM request_logs WHERE created_at > datetime('now', '-7 days') GROUP BY date(created_at) ORDER BY day ASC"
    );

    // Club data summary
    var allClubs = knowledge.getAll();
    var appDistribution = {};
    for (var i = 0; i < allClubs.length; i++) {
      var app = allClubs[i].app;
      appDistribution[app] = (appDistribution[app] || 0) + 1;
    }

    res.json({
      requests_per_day: requestsPerDay,
      top_endpoints: topEndpoints.map(function(e) {
        return { path: e.path, hits: e.hits, avg_response_ms: Math.round(e.avg_response_ms || 0) };
      }),
      error_rate: errorRate.map(function(e) {
        return { day: e.day, total: e.total, errors: e.errors, rate: e.total > 0 ? Math.round((e.errors / e.total) * 100) : 0 };
      }),
      club_distribution: appDistribution,
      total_clubs: allClubs.length,
    });
  } catch (err) {
    console.error('[API] Analytics trends error:', err.message);
    res.status(500).json({ error: 'Could not get trends' });
  }
});

// ══════════════════════════════════════════════════════════
// WEBHOOKS (API key auth)
// ══════════════════════════════════════════════════════════

// POST /api/v1/webhooks — register webhook
app.post('/api/v1/webhooks', auth.apiKeyAuth, function(req, res) {
  try {
    var { url, events, secret } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }
    if (!events || !Array.isArray(events) || events.length === 0) {
      return res.status(400).json({ error: 'Events array is required', available_events: config.webhooks.events });
    }

    // Validate events
    var validEvents = config.webhooks.events;
    var invalid = events.filter(function(e) { return !validEvents.includes(e) && e !== '*'; });
    if (invalid.length > 0) {
      return res.status(400).json({ error: 'Invalid events: ' + invalid.join(', '), available_events: validEvents });
    }

    var webhook = webhookManager.registerWebhook(req.userId, url, events, secret);
    res.status(201).json(webhook);
  } catch (err) {
    console.error('[API] Webhook register error:', err.message);
    res.status(500).json({ error: 'Could not register webhook' });
  }
});

// GET /api/v1/webhooks — list webhooks
app.get('/api/v1/webhooks', auth.apiKeyAuth, function(req, res) {
  try {
    var hooks = webhookManager.listWebhooks(req.userId);
    res.json({ webhooks: hooks });
  } catch (err) {
    console.error('[API] Webhook list error:', err.message);
    res.status(500).json({ error: 'Could not list webhooks' });
  }
});

// DELETE /api/v1/webhooks/:id — remove webhook
app.delete('/api/v1/webhooks/:id', auth.apiKeyAuth, function(req, res) {
  try {
    var result = webhookManager.removeWebhook(req.userId, req.params.id);
    if (!result.removed) {
      return res.status(404).json({ error: result.error || 'Webhook not found' });
    }
    res.json({ message: 'Webhook removed', id: req.params.id });
  } catch (err) {
    console.error('[API] Webhook remove error:', err.message);
    res.status(500).json({ error: 'Could not remove webhook' });
  }
});

// ══════════════════════════════════════════════════════════
// HEALTH
// ══════════════════════════════════════════════════════════

app.get('/api/v1/health', function(req, res) {
  try {
    var allClubs = knowledge.getAll();
    var userCount = db.get('SELECT COUNT(*) as n FROM api_users');
    var keyCount = db.get('SELECT COUNT(*) as n FROM api_keys WHERE active = 1');

    res.json({
      status: 'healthy',
      uptime: process.uptime(),
      clubs_loaded: allClubs.length,
      users: userCount ? userCount.n : 0,
      active_keys: keyCount ? keyCount.n : 0,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ status: 'unhealthy', error: err.message });
  }
});

// ══════════════════════════════════════════════════════════
// 404 / ERROR HANDLING
// ══════════════════════════════════════════════════════════

app.use(function(req, res) {
  res.status(404).json({
    error: 'Not found',
    message: 'Endpoint ' + req.method + ' ' + req.path + ' does not exist',
    docs: '/api/v1/docs',
  });
});

app.use(function(err, req, res, _next) {
  console.error('[SERVER] Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// ══════════════════════════════════════════════════════════
// STARTUP
// ══════════════════════════════════════════════════════════

async function start() {
  try {
    await db.init();
    knowledge.loadCsv();

    app.listen(config.port, function() {
      console.log('');
      console.log('='.repeat(55));
      console.log('  Table Selection API v1.0');
      console.log('  Port: ' + config.port);
      console.log('  Env: ' + config.nodeEnv);
      console.log('  Clubs: ' + knowledge.getAll().length);
      console.log('  Docs: http://localhost:' + config.port + '/api/v1/docs');
      console.log('='.repeat(55));
      console.log('');
    });
  } catch (err) {
    console.error('[SERVER] Startup failed:', err.message);
    process.exit(1);
  }
}

start();

module.exports = app;

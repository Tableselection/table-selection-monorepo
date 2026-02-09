// ═══════════════════════════════════════════════════════
// SAAS ROUTES — Enterprise SaaS routes (Express router)
// Stripe billing, team management, marketing, org settings
// Table Selection Enterprise v1.0
// ═══════════════════════════════════════════════════════

var express = require('express');
var config = require('../config');
var auth = require('./auth');
var database = require('./database');
var teamManager = require('./team-manager');
var marketingEngine = require('./marketing-engine');
var contentCalendar = require('./content-calendar');
var eventBus = require('./event-bus');

var router = express.Router();

var stripe = null;
try {
  if (config.stripe.secretKey) {
    var Stripe = require('stripe');
    stripe = new Stripe(config.stripe.secretKey);
  }
} catch (err) {
  console.warn('[SAAS] Stripe not initialized:', err.message);
}

// ─── SUBSCRIPTION ROUTES ────────────────────────────────

router.get('/api/subscription', auth.authMiddleware, function (req, res) {
  try {
    var user = database.get('SELECT plan, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'Usuario nao encontrado' });
    }
    var planDetails = config.plans[user.plan] || config.plans.enterprise;
    return res.json({ plan: user.plan || 'enterprise', details: planDetails, since: user.created_at });
  } catch (err) {
    console.error('[SAAS] Subscription error:', err.message);
    return res.status(500).json({ error: 'Erro ao buscar assinatura' });
  }
});

router.post('/api/subscription/checkout', auth.authMiddleware, function (req, res) {
  try {
    if (!stripe) {
      return res.status(503).json({ error: 'Stripe nao configurado' });
    }
    var plan = (req.body && req.body.plan) || 'enterprise';
    var priceId = config.stripe.prices[plan];
    if (!priceId) {
      return res.status(400).json({ error: 'Plano invalido: ' + plan });
    }
    var appUrl = process.env.APP_URL || ('http://localhost:' + config.server.port);
    stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: appUrl + '/dashboard?checkout=success',
      cancel_url: appUrl + '/dashboard?checkout=cancel',
      client_reference_id: String(req.user.id),
      customer_email: req.user.email,
    }).then(function (session) {
      return res.json({ url: session.url, sessionId: session.id });
    }).catch(function (err) {
      console.error('[SAAS] Checkout error:', err.message);
      return res.status(500).json({ error: 'Erro ao criar sessao de checkout' });
    });
  } catch (err) {
    console.error('[SAAS] Checkout error:', err.message);
    return res.status(500).json({ error: 'Erro ao criar checkout' });
  }
});

router.post('/api/webhook/stripe', express.raw({ type: 'application/json' }), function (req, res) {
  try {
    if (!stripe) return res.status(503).json({ error: 'Stripe nao configurado' });

    var sig = req.headers['stripe-signature'];
    var event;
    try {
      if (config.stripe.webhookSecret) {
        event = stripe.webhooks.constructEvent(req.body, sig, config.stripe.webhookSecret);
      } else {
        event = JSON.parse(req.body.toString());
      }
    } catch (err) {
      return res.status(400).json({ error: 'Assinatura invalida' });
    }

    if (event.type === 'checkout.session.completed') {
      var session = event.data.object;
      var userId = session.client_reference_id;
      if (userId) {
        var db = database.getDb();
        if (db) {
          db.run("UPDATE users SET plan = 'enterprise' WHERE id = ?", [parseInt(userId, 10)]);
          database.save();
        }
      }
    } else if (event.type === 'customer.subscription.deleted') {
      var sub = event.data.object;
      var custId = sub.customer;
      var db2 = database.getDb();
      if (db2) {
        db2.run("UPDATE users SET plan = 'free' WHERE stripe_customer_id = ?", [custId]);
        database.save();
      }
    }

    return res.json({ received: true });
  } catch (err) {
    console.error('[SAAS] Webhook error:', err.message);
    return res.status(500).json({ error: 'Erro no webhook' });
  }
});

// ─── TEAM ROUTES ────────────────────────────────────────

router.get('/api/team', auth.authMiddleware, auth.requireRole(['admin', 'manager']), function (req, res) {
  try {
    var orgId = req.user.org_id || 1;
    var members = teamManager.listMembers(orgId);
    return res.json({ total: members.length, members: members });
  } catch (err) {
    console.error('[SAAS] Team list error:', err.message);
    return res.status(500).json({ error: 'Erro ao listar equipe' });
  }
});

router.post('/api/team', auth.authMiddleware, auth.requireRole(['admin', 'manager']), function (req, res) {
  try {
    var orgId = req.user.org_id || 1;
    var result = teamManager.addMember(orgId, req.body || {});
    if (result.error) {
      return res.status(400).json(result);
    }
    return res.status(201).json(result);
  } catch (err) {
    console.error('[SAAS] Team add error:', err.message);
    return res.status(500).json({ error: 'Erro ao adicionar membro' });
  }
});

router.put('/api/team/:id', auth.authMiddleware, auth.requireRole(['admin', 'manager']), function (req, res) {
  try {
    var orgId = req.user.org_id || 1;
    var memberId = parseInt(req.params.id, 10);
    var body = req.body || {};

    if (body.bankroll_change && body.bankroll_type) {
      var result = teamManager.updateBankroll(orgId, memberId, body.bankroll_change, body.bankroll_type);
      return res.json(result);
    }

    // General update
    var db = database.getDb();
    if (!db) return res.status(500).json({ error: 'Database nao disponivel' });

    var fields = [];
    var values = [];
    var allowed = ['name', 'email', 'role', 'bankroll'];
    for (var key in body) {
      if (allowed.indexOf(key) !== -1 && body[key] !== undefined) {
        fields.push(key + ' = ?');
        values.push(body[key]);
      }
    }
    if (fields.length > 0) {
      values.push(memberId, orgId);
      db.run('UPDATE team_members SET ' + fields.join(', ') + ' WHERE id = ? AND org_id = ?', values);
      database.save();
    }

    var member = teamManager.getMember(orgId, memberId);
    return res.json({ success: true, member: member });
  } catch (err) {
    console.error('[SAAS] Team update error:', err.message);
    return res.status(500).json({ error: 'Erro ao atualizar membro' });
  }
});

router.delete('/api/team/:id', auth.authMiddleware, auth.requireRole(['admin']), function (req, res) {
  try {
    var orgId = req.user.org_id || 1;
    var memberId = parseInt(req.params.id, 10);
    var result = teamManager.removeMember(orgId, memberId);
    return res.json(result);
  } catch (err) {
    console.error('[SAAS] Team delete error:', err.message);
    return res.status(500).json({ error: 'Erro ao remover membro' });
  }
});

router.get('/api/team/stats', auth.authMiddleware, auth.requireRole(['admin', 'manager']), function (req, res) {
  try {
    var orgId = req.user.org_id || 1;
    var stats = teamManager.getTeamStats(orgId);
    return res.json(stats);
  } catch (err) {
    console.error('[SAAS] Team stats error:', err.message);
    return res.status(500).json({ error: 'Erro ao obter estatisticas' });
  }
});

// ─── MARKETING ROUTES ───────────────────────────────────

router.get('/api/marketing/calendar', auth.authMiddleware, function (req, res) {
  try {
    var orgId = req.user.org_id || 1;
    var calendar = contentCalendar.getWeekCalendar(orgId);
    return res.json(calendar);
  } catch (err) {
    console.error('[SAAS] Marketing calendar error:', err.message);
    return res.status(500).json({ error: 'Erro ao obter calendario' });
  }
});

router.post('/api/marketing/generate', auth.authMiddleware, auth.requireRole(['admin', 'manager']), function (req, res) {
  try {
    var orgId = req.user.org_id || 1;
    var body = req.body || {};
    var tipo = body.tipo || 'post';
    var tema = body.tema || 'dicas_nlh';

    marketingEngine.generatePost(tipo, tema, orgId).then(function (content) {
      return res.json({ success: true, content: content });
    }).catch(function (err) {
      console.error('[SAAS] Generate error:', err.message);
      return res.status(500).json({ error: 'Erro ao gerar conteudo' });
    });
  } catch (err) {
    console.error('[SAAS] Marketing generate error:', err.message);
    return res.status(500).json({ error: 'Erro ao gerar conteudo' });
  }
});

router.put('/api/marketing/:id/approve', auth.authMiddleware, auth.requireRole(['admin']), function (req, res) {
  try {
    var contentId = parseInt(req.params.id, 10);
    var result = contentCalendar.approvePost(contentId);
    return res.json(result);
  } catch (err) {
    console.error('[SAAS] Marketing approve error:', err.message);
    return res.status(500).json({ error: 'Erro ao aprovar conteudo' });
  }
});

router.get('/api/marketing/themes', auth.authMiddleware, function (req, res) {
  try {
    return res.json({ themes: marketingEngine.getThemes() });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao listar temas' });
  }
});

router.get('/api/marketing/queue', auth.authMiddleware, function (req, res) {
  try {
    var orgId = req.user.org_id || 1;
    var queue = contentCalendar.getApprovalQueue(orgId);
    return res.json({ total: queue.length, items: queue });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao obter fila de aprovacao' });
  }
});

// ─── ORGANIZATION SETTINGS ROUTES ───────────────────────

router.get('/api/org/settings', auth.authMiddleware, auth.requireRole(['admin']), function (req, res) {
  try {
    var orgId = req.user.org_id || 1;
    var org = database.get('SELECT * FROM organizations WHERE id = ?', [orgId]);
    if (!org) {
      return res.json({
        id: orgId,
        name: config.organization.name,
        white_label_enabled: config.organization.whiteLabelEnabled,
        team_max_members: config.organization.teamMaxMembers,
        plan: 'enterprise',
      });
    }

    var wlConfig = {};
    try {
      wlConfig = JSON.parse(org.white_label_config || '{}');
    } catch (e) {
      wlConfig = {};
    }

    return res.json({
      id: org.id,
      name: org.name,
      slug: org.slug,
      plan: org.plan,
      white_label_config: wlConfig,
      created_at: org.created_at,
    });
  } catch (err) {
    console.error('[SAAS] Org settings error:', err.message);
    return res.status(500).json({ error: 'Erro ao obter configuracoes' });
  }
});

router.put('/api/org/settings', auth.authMiddleware, auth.requireRole(['admin']), function (req, res) {
  try {
    var orgId = req.user.org_id || 1;
    var body = req.body || {};
    var db = database.getDb();
    if (!db) return res.status(500).json({ error: 'Database nao disponivel' });

    // Check if org exists
    var existing = database.get('SELECT id FROM organizations WHERE id = ?', [orgId]);
    if (!existing) {
      // Create the organization
      db.run(
        "INSERT INTO organizations (id, name, slug, plan) VALUES (?, ?, ?, 'enterprise')",
        [orgId, body.name || config.organization.name, body.slug || 'default']
      );
    }

    var fields = [];
    var values = [];

    if (body.name) { fields.push('name = ?'); values.push(body.name); }
    if (body.slug) { fields.push('slug = ?'); values.push(body.slug); }
    if (body.white_label_config) {
      var wlJson = typeof body.white_label_config === 'string' ? body.white_label_config : JSON.stringify(body.white_label_config);
      fields.push('white_label_config = ?');
      values.push(wlJson);
    }

    if (fields.length > 0) {
      values.push(orgId);
      db.run('UPDATE organizations SET ' + fields.join(', ') + ' WHERE id = ?', values);
      database.save();
    }

    return res.json({ success: true, org_id: orgId });
  } catch (err) {
    console.error('[SAAS] Org update error:', err.message);
    return res.status(500).json({ error: 'Erro ao atualizar configuracoes' });
  }
});

// ─── ANALYTICS ROUTES ───────────────────────────────────

router.get('/api/analytics/overview', auth.authMiddleware, function (req, res) {
  try {
    var orgId = req.user.org_id || 1;
    var db = database.getDb();
    if (!db) return res.status(500).json({ error: 'Database nao disponivel' });

    var analytics = {
      timestamp: new Date().toISOString(),
      org_id: orgId,
      leads: { total: 0, by_status: {} },
      conversations: { total: 0, today: 0 },
      team: { total: 0, total_bankroll: 0 },
      marketing: { total: 0, pending: 0 },
      events: { total: eventBus.logs.length, recent: eventBus.obterLogs(10).length },
    };

    // Leads
    try {
      var leadRes = db.exec('SELECT status, COUNT(*) FROM clientes WHERE org_id = ? GROUP BY status', [orgId]);
      if (leadRes.length > 0) {
        var total = 0;
        leadRes[0].values.forEach(function (row) {
          analytics.leads.by_status[row[0] || 'unknown'] = row[1];
          total += row[1];
        });
        analytics.leads.total = total;
      }
    } catch (e) { /* ignore */ }

    // Conversations
    try {
      var convRes = db.exec('SELECT COUNT(*) FROM conversas WHERE org_id = ?', [orgId]);
      if (convRes.length > 0) analytics.conversations.total = convRes[0].values[0][0];
    } catch (e) { /* ignore */ }

    try {
      var todayRes = db.exec("SELECT COUNT(DISTINCT phone) FROM conversas WHERE org_id = ? AND timestamp >= date('now')", [orgId]);
      if (todayRes.length > 0) analytics.conversations.today = todayRes[0].values[0][0];
    } catch (e) { /* ignore */ }

    // Team
    try {
      var teamRes = db.exec('SELECT COUNT(*), COALESCE(SUM(bankroll),0) FROM team_members WHERE org_id = ?', [orgId]);
      if (teamRes.length > 0) {
        analytics.team.total = teamRes[0].values[0][0];
        analytics.team.total_bankroll = teamRes[0].values[0][1];
      }
    } catch (e) { /* ignore */ }

    // Marketing
    try {
      var mkRes = db.exec('SELECT COUNT(*) FROM marketing_content WHERE org_id = ?', [orgId]);
      if (mkRes.length > 0) analytics.marketing.total = mkRes[0].values[0][0];
    } catch (e) { /* ignore */ }

    try {
      var mkPending = db.exec("SELECT COUNT(*) FROM marketing_content WHERE org_id = ? AND status = 'rascunho'", [orgId]);
      if (mkPending.length > 0) analytics.marketing.pending = mkPending[0].values[0][0];
    } catch (e) { /* ignore */ }

    return res.json(analytics);
  } catch (err) {
    console.error('[SAAS] Analytics error:', err.message);
    return res.status(500).json({ error: 'Erro ao gerar analytics' });
  }
});

module.exports = router;

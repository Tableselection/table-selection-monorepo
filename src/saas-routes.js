// ═══════════════════════════════════════════════════════
// SAAS ROUTES — Stripe billing & analytics
// Table Selection Pro
// ═══════════════════════════════════════════════════════

const express = require('express');
const config = require('../config');
const { authMiddleware, requirePlan } = require('./auth');
const { getDb, save: saveDb } = require('./database');

var router = express.Router();

let stripe = null;
try {
  if (config.stripe.secretKey) {
    var Stripe = require('stripe');
    stripe = new Stripe(config.stripe.secretKey);
  }
} catch (err) {
  console.warn('[SAAS] Stripe not initialized:', err.message);
}

// ─── GET /api/subscription ─────────────────────────────
// Get current user subscription info
router.get('/api/subscription', authMiddleware, function (req, res) {
  try {
    var db = getDb();
    var result = db.exec(
      'SELECT plan, stripe_customer_id, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!result.length || !result[0].values.length) {
      return res.status(404).json({ error: 'Usuario nao encontrado' });
    }

    var row = result[0].values[0];
    var cols = result[0].columns;
    var user = {};
    cols.forEach(function (c, i) { user[c] = row[i]; });

    var planDetails = config.plans[user.plan] || config.plans.free;

    return res.json({
      plan: user.plan || 'free',
      details: planDetails,
      stripe_customer_id: user.stripe_customer_id || null,
      since: user.created_at,
    });
  } catch (err) {
    console.error('[SAAS] Subscription error:', err.message);
    return res.status(500).json({ error: 'Erro ao buscar assinatura' });
  }
});

// ─── POST /api/subscription/checkout ───────────────────
// Create Stripe checkout session
router.post('/api/subscription/checkout', authMiddleware, function (req, res) {
  try {
    if (!stripe) {
      return res.status(503).json({ error: 'Stripe nao configurado' });
    }

    var plan = req.body.plan || 'pro';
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

// ─── POST /api/webhook/stripe ──────────────────────────
// Stripe webhook handler
router.post('/api/webhook/stripe', express.raw({ type: 'application/json' }), function (req, res) {
  try {
    if (!stripe) {
      return res.status(503).json({ error: 'Stripe nao configurado' });
    }

    var sig = req.headers['stripe-signature'];
    var event;

    try {
      if (config.stripe.webhookSecret) {
        event = stripe.webhooks.constructEvent(req.body, sig, config.stripe.webhookSecret);
      } else {
        event = JSON.parse(req.body.toString());
      }
    } catch (err) {
      console.error('[SAAS] Webhook signature error:', err.message);
      return res.status(400).json({ error: 'Assinatura invalida' });
    }

    if (event.type === 'checkout.session.completed') {
      var session = event.data.object;
      var userId = session.client_reference_id;
      var customerId = session.customer;

      if (userId) {
        var db = getDb();
        db.run(
          "UPDATE users SET plan = 'pro', stripe_customer_id = ? WHERE id = ?",
          [customerId, parseInt(userId, 10)]
        );
        saveDb();
        console.log('[SAAS] User', userId, 'upgraded to Pro');
      }
    } else if (event.type === 'customer.subscription.deleted') {
      var sub = event.data.object;
      var custId = sub.customer;

      var db2 = getDb();
      db2.run(
        "UPDATE users SET plan = 'free' WHERE stripe_customer_id = ?",
        [custId]
      );
      saveDb();
      console.log('[SAAS] Subscription cancelled for customer', custId);
    }

    return res.json({ received: true });
  } catch (err) {
    console.error('[SAAS] Webhook error:', err.message);
    return res.status(500).json({ error: 'Erro no webhook' });
  }
});

// ─── GET /api/analytics/overview ───────────────────────
// Dashboard analytics overview
router.get('/api/analytics/overview', authMiddleware, requirePlan('pro'), function (req, res) {
  try {
    var db = getDb();
    if (!db) {
      return res.status(500).json({ error: 'Database nao disponivel' });
    }

    var analytics = {
      timestamp: new Date().toISOString(),
      users: { total: 0 },
      leads: { total: 0, by_status: {} },
      conversations: { total: 0, today: 0 },
      events: { total: 0, recent: 0 },
    };

    // Total users
    try {
      var usersResult = db.exec('SELECT COUNT(*) FROM users');
      if (usersResult.length > 0) analytics.users.total = usersResult[0].values[0][0];
    } catch (e) { /* ignore */ }

    // Total leads and by status
    try {
      var leadsResult = db.exec('SELECT status, COUNT(*) FROM clientes GROUP BY status');
      if (leadsResult.length > 0) {
        var totalLeads = 0;
        leadsResult[0].values.forEach(function (row) {
          analytics.leads.by_status[row[0] || 'unknown'] = row[1];
          totalLeads += row[1];
        });
        analytics.leads.total = totalLeads;
      }
    } catch (e) { /* ignore */ }

    // Total conversations
    try {
      var convsResult = db.exec('SELECT COUNT(*) FROM conversas');
      if (convsResult.length > 0) analytics.conversations.total = convsResult[0].values[0][0];
    } catch (e) { /* ignore */ }

    // Today conversations
    try {
      var todayResult = db.exec("SELECT COUNT(DISTINCT phone) FROM conversas WHERE timestamp >= date('now')");
      if (todayResult.length > 0) analytics.conversations.today = todayResult[0].values[0][0];
    } catch (e) { /* ignore */ }

    // Events from event bus
    var eventBus = require('./event-bus');
    analytics.events.total = eventBus.logs.length;
    analytics.events.recent = eventBus.obterLogs(10).length;

    return res.json(analytics);
  } catch (err) {
    console.error('[SAAS] Analytics error:', err.message);
    return res.status(500).json({ error: 'Erro ao gerar analytics' });
  }
});

module.exports = router;

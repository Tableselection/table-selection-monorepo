const axios = require('axios');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const config = require('../config');
const db = require('./database');

/**
 * Register a new webhook for a user.
 */
function registerWebhook(userId, url, events, secret) {
  try {
    const id = uuidv4();
    const webhookSecret = secret || crypto.randomBytes(32).toString('hex');
    const eventsStr = JSON.stringify(events || []);

    db.run(
      'INSERT INTO webhooks (id, user_id, url, events, secret, active) VALUES (?, ?, ?, ?, ?, 1)',
      [id, userId, url, eventsStr, webhookSecret]
    );

    return { id, url, events: events || [], secret: webhookSecret, active: true };
  } catch (err) {
    console.error('[WEBHOOK] Register error:', err.message);
    throw err;
  }
}

/**
 * Remove a webhook (must belong to user).
 */
function removeWebhook(userId, webhookId) {
  try {
    const hook = db.get('SELECT * FROM webhooks WHERE id = ? AND user_id = ?', [webhookId, userId]);
    if (!hook) {
      return { removed: false, error: 'Webhook not found' };
    }
    db.run('DELETE FROM webhooks WHERE id = ?', [webhookId]);
    return { removed: true };
  } catch (err) {
    console.error('[WEBHOOK] Remove error:', err.message);
    throw err;
  }
}

/**
 * List all webhooks for a user.
 */
function listWebhooks(userId) {
  try {
    const hooks = db.all('SELECT id, url, events, active, created_at FROM webhooks WHERE user_id = ?', [userId]);
    return hooks.map(function(h) {
      try {
        h.events = JSON.parse(h.events || '[]');
      } catch (e) {
        h.events = [];
      }
      return h;
    });
  } catch (err) {
    console.error('[WEBHOOK] List error:', err.message);
    return [];
  }
}

/**
 * Generate HMAC signature for a payload.
 */
function signPayload(payload, secret) {
  const body = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return crypto.createHmac('sha256', secret).update(body).digest('hex');
}

/**
 * Deliver a webhook with retry and exponential backoff.
 */
async function deliverWebhook(hook, event, payload) {
  const maxRetries = config.webhooks.maxRetries;
  const baseDelay = config.webhooks.retryBaseDelayMs;
  const body = JSON.stringify({ event: event, data: payload, timestamp: new Date().toISOString() });
  const signature = signPayload(body, hook.secret);

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await axios.post(hook.url, body, {
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Signature': signature,
          'X-Webhook-Event': event,
        },
        timeout: config.webhooks.timeoutMs,
      });

      // Log successful delivery
      try {
        db.run(
          'INSERT INTO webhook_deliveries (id, webhook_id, event, payload, status_code) VALUES (?, ?, ?, ?, ?)',
          [uuidv4(), hook.id, event, body, response.status]
        );
      } catch (e) {
        // Log error is non-critical
      }

      return { success: true, status: response.status, attempt: attempt + 1 };
    } catch (err) {
      const statusCode = err.response ? err.response.status : 0;

      // Log failed delivery
      try {
        db.run(
          'INSERT INTO webhook_deliveries (id, webhook_id, event, payload, status_code) VALUES (?, ?, ?, ?, ?)',
          [uuidv4(), hook.id, event, body, statusCode]
        );
      } catch (e) {
        // Log error is non-critical
      }

      // If last attempt, give up
      if (attempt === maxRetries - 1) {
        console.error('[WEBHOOK] Delivery failed after ' + maxRetries + ' attempts to ' + hook.url + ': ' + err.message);
        return { success: false, status: statusCode, attempt: attempt + 1, error: err.message };
      }

      // Exponential backoff
      const delay = baseDelay * Math.pow(2, attempt);
      await new Promise(function(resolve) { setTimeout(resolve, delay); });
    }
  }
}

/**
 * Trigger webhooks for an event.
 * Finds all active webhooks subscribed to the event and delivers payload.
 */
async function triggerWebhook(event, payload) {
  try {
    const hooks = db.all('SELECT * FROM webhooks WHERE active = 1');
    const results = [];

    for (const hook of hooks) {
      try {
        const events = JSON.parse(hook.events || '[]');
        if (events.includes(event) || events.includes('*')) {
          const result = await deliverWebhook(hook, event, payload);
          results.push({ webhookId: hook.id, url: hook.url, result: result });
        }
      } catch (err) {
        console.error('[WEBHOOK] Trigger error for hook ' + hook.id + ':', err.message);
        results.push({ webhookId: hook.id, url: hook.url, result: { success: false, error: err.message } });
      }
    }

    return results;
  } catch (err) {
    console.error('[WEBHOOK] Trigger error:', err.message);
    return [];
  }
}

module.exports = {
  registerWebhook,
  removeWebhook,
  listWebhooks,
  triggerWebhook,
};

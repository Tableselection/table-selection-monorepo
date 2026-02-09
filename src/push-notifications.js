// ===================================================
// PUSH NOTIFICATIONS — Web Push API (Table Selection Mobile)
// ===================================================

var webpush = require('web-push');
var config = require('../config');
var database = require('./database');

function init() {
  try {
    if (config.push.vapidPublicKey && config.push.vapidPrivateKey) {
      webpush.setVapidDetails(
        config.push.vapidEmail,
        config.push.vapidPublicKey,
        config.push.vapidPrivateKey
      );
      console.log('[PUSH] VAPID keys configured');
    } else {
      console.warn('[PUSH] VAPID keys not set — push notifications disabled');
    }
  } catch (err) {
    console.error('[PUSH] Init error:', err.message);
  }
}

function generateVapidKeys() {
  try {
    return webpush.generateVAPIDKeys();
  } catch (err) {
    console.error('[PUSH] generateVapidKeys error:', err.message);
    return null;
  }
}

function subscribe(userId, subscription) {
  try {
    var db = database.getDb();
    if (!db) return { error: 'Database nao inicializado' };
    if (!subscription || !subscription.endpoint) return { error: 'Subscription invalida' };

    db.run('DELETE FROM push_subscriptions WHERE user_id = ?', [userId]);

    var keysJson = JSON.stringify(subscription.keys || {});
    db.run(
      'INSERT INTO push_subscriptions (user_id, endpoint, keys_json) VALUES (?, ?, ?)',
      [userId, subscription.endpoint, keysJson]
    );
    database.save();

    console.log('[PUSH] Subscription saved for user', userId);
    return { success: true };
  } catch (err) {
    console.error('[PUSH] Subscribe error:', err.message);
    return { error: err.message };
  }
}

function unsubscribe(userId) {
  try {
    var db = database.getDb();
    if (!db) return { error: 'Database nao inicializado' };

    db.run('DELETE FROM push_subscriptions WHERE user_id = ?', [userId]);
    database.save();

    console.log('[PUSH] Subscription removed for user', userId);
    return { success: true };
  } catch (err) {
    console.error('[PUSH] Unsubscribe error:', err.message);
    return { error: err.message };
  }
}

async function sendPush(userId, title, body, data) {
  try {
    var db = database.getDb();
    if (!db) return { error: 'Database nao inicializado' };

    var result = db.exec(
      'SELECT endpoint, keys_json FROM push_subscriptions WHERE user_id = ?',
      [userId]
    );
    if (!result.length || !result[0].values.length) return { error: 'Sem subscription' };

    var row = result[0].values[0];
    var subscription = {
      endpoint: row[0],
      keys: JSON.parse(row[1] || '{}'),
    };

    var payload = JSON.stringify({ title: title, body: body, data: data || {} });
    await webpush.sendNotification(subscription, payload);

    console.log('[PUSH] Sent to user', userId, ':', title);
    return { success: true };
  } catch (err) {
    console.error('[PUSH] sendPush error:', err.message);
    return { error: err.message };
  }
}

async function sendBulkPush(title, body, data) {
  try {
    var db = database.getDb();
    if (!db) return { error: 'Database nao inicializado' };

    var result = db.exec('SELECT user_id, endpoint, keys_json FROM push_subscriptions');
    if (!result.length || !result[0].values.length) return { sent: 0 };

    var payload = JSON.stringify({ title: title, body: body, data: data || {} });
    var sent = 0;

    for (var i = 0; i < result[0].values.length; i++) {
      try {
        var row = result[0].values[i];
        var subscription = {
          endpoint: row[1],
          keys: JSON.parse(row[2] || '{}'),
        };
        await webpush.sendNotification(subscription, payload);
        sent++;
      } catch (e) {
        console.warn('[PUSH] Bulk send failed for user', result[0].values[i][0], ':', e.message);
      }
    }

    console.log('[PUSH] Bulk sent:', sent, '/', result[0].values.length);
    return { sent: sent, total: result[0].values.length };
  } catch (err) {
    console.error('[PUSH] sendBulkPush error:', err.message);
    return { error: err.message };
  }
}

async function notifyFishAlert(userId, clube, fishScore) {
  try {
    return await sendPush(
      userId,
      'Mesa Quente!',
      clube + ' - Fish Score: ' + fishScore + '/10',
      { type: 'fish_alert', clube: clube, score: fishScore }
    );
  } catch (err) {
    console.error('[PUSH] notifyFishAlert error:', err.message);
    return { error: err.message };
  }
}

module.exports = {
  init: init,
  generateVapidKeys: generateVapidKeys,
  subscribe: subscribe,
  unsubscribe: unsubscribe,
  sendPush: sendPush,
  sendBulkPush: sendBulkPush,
  notifyFishAlert: notifyFishAlert,
};

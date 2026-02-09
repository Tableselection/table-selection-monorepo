// ═══════════════════════════════════════════════════════
// FOLLOW-UP — Re-engajamento automatico de leads
// Table Selection Enterprise — org-aware
// ═══════════════════════════════════════════════════════

var config = require('../config');
var eventBus = require('./event-bus');
var database = require('./database');

var followUpInterval = null;

/**
 * Start the follow-up check interval
 */
function start() {
  try {
    if (!config.followUp.enabled) {
      console.log('[FOLLOW-UP] Disabled by config');
      return;
    }
    var intervalMs = (config.followUp.intervalHours || 4) * 60 * 60 * 1000;
    followUpInterval = setInterval(function () {
      checkFollowUps();
    }, intervalMs);
    console.log('[FOLLOW-UP] Started (interval: ' + config.followUp.intervalHours + 'h)');
  } catch (err) {
    console.error('[FOLLOW-UP] Start error:', err.message);
  }
}

/**
 * Stop the follow-up system
 */
function stop() {
  try {
    if (followUpInterval) {
      clearInterval(followUpInterval);
      followUpInterval = null;
    }
  } catch (err) {
    console.error('[FOLLOW-UP] Stop error:', err.message);
  }
}

/**
 * Check leads that need follow-up (all orgs)
 */
function checkFollowUps() {
  try {
    if (isQuietHours()) {
      console.log('[FOLLOW-UP] Quiet hours, skipping');
      return;
    }

    var db = database.getDb();
    if (!db) return;

    var hoursAgo = config.followUp.intervalHours || 4;
    var maxAttempts = config.followUp.maxAttempts || 2;

    // Find leads without recent conversation — org-aware
    var result = db.exec(
      'SELECT c.phone, c.org_id, c.nome, c.status, ' +
      "(SELECT COUNT(*) FROM logs_agente WHERE tipo = 'followup' AND dados LIKE '%' || c.phone || '%' AND org_id = c.org_id) as attempts, " +
      '(SELECT MAX(timestamp) FROM conversas WHERE phone = c.phone AND org_id = c.org_id) as last_msg ' +
      'FROM clientes c ' +
      "WHERE c.status IN ('lead', 'qualificado', 'interessado') " +
      'AND c.phone NOT IN (' +
      '  SELECT DISTINCT phone FROM conversas ' +
      "  WHERE timestamp >= datetime('now', '-" + hoursAgo + " hours') AND org_id = c.org_id" +
      ')'
    );

    if (!result.length || !result[0].values.length) return;

    var cols = result[0].columns;
    result[0].values.forEach(function (row) {
      try {
        var lead = {};
        cols.forEach(function (col, i) { lead[col] = row[i]; });

        var attempts = parseInt(lead.attempts, 10) || 0;
        if (attempts < maxAttempts) {
          sendFollowUp(lead.phone, lead.nome, lead.status, lead.org_id);
        }
      } catch (innerErr) {
        console.error('[FOLLOW-UP] Process lead error:', innerErr.message);
      }
    });
  } catch (err) {
    console.error('[FOLLOW-UP] Check error:', err.message);
  }
}

/**
 * Send a follow-up message to a lead (org-aware)
 * @param {string} phone - Phone number
 * @param {string} nome - Lead name
 * @param {string} status - Current funnel status
 * @param {number} orgId - Organization ID
 */
function sendFollowUp(phone, nome, status, orgId) {
  try {
    var greeting = nome ? ('Oi ' + nome + '! ') : 'Oi! ';
    var message = greeting + 'Tudo bem? Vi que voce se interessou pelo nosso servico de poker. ';

    if (status === 'interessado' || status === 'qualificado') {
      message += 'Posso te ajudar a escolher o melhor clube para o seu perfil? Temos opcoes com ate 80% de rakeback!';
    } else {
      message += 'Temos mais de 78 clubes nas melhores plataformas. Quer saber mais?';
    }

    // Log the follow-up attempt with org_id
    var db = database.getDb();
    if (db) {
      db.run('INSERT INTO logs_agente (org_id, tipo, agente, dados) VALUES (?, ?, ?, ?)', [
        orgId || 1,
        'followup',
        'FOLLOW-UP',
        JSON.stringify({ phone: phone, nome: nome, status: status }),
      ]);
      database.save();
    }

    eventBus.emitir('followup.enviado', { phone: phone, message: message, org_id: orgId });
    console.log('[FOLLOW-UP] Sent to', phone, '(org:', orgId, ')');

    return message;
  } catch (err) {
    console.error('[FOLLOW-UP] Send error:', err.message);
    return null;
  }
}

/**
 * Check if current time is within quiet hours
 * @returns {boolean}
 */
function isQuietHours() {
  try {
    var hour = new Date().getHours();
    var quietStart = config.followUp.quietStart || 22;
    var quietEnd = config.followUp.quietEnd || 8;

    if (quietStart > quietEnd) {
      return hour >= quietStart || hour < quietEnd;
    }
    return hour >= quietStart && hour < quietEnd;
  } catch (err) {
    return false;
  }
}

module.exports = {
  start: start,
  stop: stop,
  checkFollowUps: checkFollowUps,
  sendFollowUp: sendFollowUp,
  isQuietHours: isQuietHours,
};

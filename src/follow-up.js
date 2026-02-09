// ═══════════════════════════════════════════════════════
// FOLLOW-UP — Re-engajamento automatico de leads
// Table Selection Pro
// ═══════════════════════════════════════════════════════

const config = require('../config');
const eventBus = require('./event-bus');
const { getDb, save: saveDb } = require('./database');

let followUpInterval = null;

/**
 * Start the follow-up check interval
 */
function start() {
  try {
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
  if (followUpInterval) {
    clearInterval(followUpInterval);
    followUpInterval = null;
  }
}

/**
 * Check leads that need follow-up
 */
function checkFollowUps() {
  try {
    if (isQuietHours()) {
      console.log('[FOLLOW-UP] Quiet hours, skipping');
      return;
    }

    var db = getDb();
    if (!db) return;

    var hoursAgo = config.followUp.intervalHours || 4;
    var maxAttempts = config.followUp.maxAttempts || 2;

    // Find leads without recent conversation
    var result = db.exec(
      "SELECT c.phone, c.nome, c.status, " +
      "(SELECT COUNT(*) FROM logs_agente WHERE tipo = 'followup' AND dados LIKE '%' || c.phone || '%') as attempts, " +
      "(SELECT MAX(timestamp) FROM conversas WHERE phone = c.phone) as last_msg " +
      "FROM clientes c " +
      "WHERE c.status IN ('lead', 'qualificado', 'interessado') " +
      "AND c.phone NOT IN (" +
      "  SELECT DISTINCT phone FROM conversas " +
      "  WHERE timestamp >= datetime('now', '-" + hoursAgo + " hours')" +
      ")"
    );

    if (!result.length || !result[0].values.length) return;

    var cols = result[0].columns;
    result[0].values.forEach(function (row) {
      var lead = {};
      cols.forEach(function (col, i) { lead[col] = row[i]; });

      var attempts = parseInt(lead.attempts, 10) || 0;
      if (attempts < maxAttempts) {
        sendFollowUp(lead.phone, lead.nome, lead.status);
      }
    });
  } catch (err) {
    console.error('[FOLLOW-UP] Check error:', err.message);
  }
}

/**
 * Send a follow-up message to a lead
 * @param {string} phone - Phone number
 * @param {string} nome - Lead name
 * @param {string} status - Current funnel status
 */
function sendFollowUp(phone, nome, status) {
  try {
    var greeting = nome ? ('Oi ' + nome + '! ') : 'Oi! ';
    var message = greeting + 'Tudo bem? Vi que voce se interessou pelo nosso servico de poker. ';

    if (status === 'interessado' || status === 'qualificado') {
      message += 'Posso te ajudar a escolher o melhor clube para o seu perfil? Temos opcoes com ate 80% de rakeback!';
    } else {
      message += 'Temos mais de 78 clubes nas melhores plataformas. Quer saber mais?';
    }

    // Log the follow-up attempt
    var db = getDb();
    if (db) {
      db.run('INSERT INTO logs_agente (tipo, agente, dados) VALUES (?, ?, ?)', [
        'followup',
        'FOLLOW-UP',
        JSON.stringify({ phone: phone, nome: nome, status: status }),
      ]);
      saveDb();
    }

    eventBus.emitir('followup.enviado', { phone: phone, message: message });
    console.log('[FOLLOW-UP] Sent to', phone);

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
  var hour = new Date().getHours();
  var quietStart = config.followUp.quietStart || 22;
  var quietEnd = config.followUp.quietEnd || 8;

  if (quietStart > quietEnd) {
    return hour >= quietStart || hour < quietEnd;
  }
  return hour >= quietStart && hour < quietEnd;
}

module.exports = {
  start,
  stop,
  checkFollowUps,
  sendFollowUp,
  isQuietHours,
};

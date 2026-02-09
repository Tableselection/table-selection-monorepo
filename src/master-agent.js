// ===================================================
// MASTER AGENT — Simplified for Mobile (push alerts focus)
// Table Selection Mobile v1.0
// ===================================================

var config = require('../config');
var eventBus = require('./event-bus');
var database = require('./database');

var monitorInterval = null;
var started = false;
var pushModule = null;

function start() {
  try {
    if (!config.master.enabled) {
      console.log('[MASTER] Disabled by config');
      return;
    }

    if (started) {
      console.log('[MASTER] Already started');
      return;
    }

    started = true;
    console.log('[MASTER] Starting (mobile alerts focus)');

    try {
      pushModule = require('./push-notifications');
    } catch (e) {
      console.warn('[MASTER] Push module not available:', e.message);
    }

    setupEventListeners();

    monitorInterval = setInterval(function () {
      monitorSystem();
    }, 300000);

    eventBus.emitir('master.inicio', { autonomy: config.master.autonomyLevel });
    console.log('[MASTER] Agent started successfully');
  } catch (err) {
    console.error('[MASTER] Start error:', err.message);
  }
}

function setupEventListeners() {
  try {
    eventBus.on('fish.alert', function (dados) {
      try {
        console.log('[MASTER] Fish alert:', dados.clube, 'score:', dados.fishScore);
        if (pushModule && dados.fishScore > 7) {
          pushModule.sendBulkPush(
            'Mesa Quente Detectada!',
            dados.clube + ' - Fish Score: ' + dados.fishScore + '/10',
            { type: 'fish_alert', clube: dados.clube, score: dados.fishScore }
          );
        }
        saveAlertForAllUsers('fish', 'Mesa quente: ' + dados.clube + ' (Fish Score: ' + dados.fishScore + ')');
      } catch (e) {
        console.error('[MASTER] Fish alert handler error:', e.message);
      }
    });

    eventBus.on('lead.novo', function (dados) {
      try {
        console.log('[MASTER] New lead detected:', dados.phone || 'unknown');
        eventBus.emitir('master.alerta', {
          tipo: 'novo_lead',
          mensagem: 'Novo lead: ' + (dados.phone || 'desconhecido'),
        });
      } catch (e) {
        console.error('[MASTER] Lead handler error:', e.message);
      }
    });

    eventBus.on('agente.erro', function (dados) {
      try {
        console.log('[MASTER] Agent error detected:', dados.error || 'unknown');
      } catch (e) {
        console.error('[MASTER] Error handler error:', e.message);
      }
    });
  } catch (err) {
    console.error('[MASTER] Event listener setup error:', err.message);
  }
}

function saveAlertForAllUsers(tipo, mensagem) {
  try {
    var db = database.getDb();
    if (!db) return;

    var usersResult = db.exec('SELECT id FROM users');
    if (!usersResult.length || !usersResult[0].values.length) return;

    usersResult[0].values.forEach(function (row) {
      try {
        db.run(
          'INSERT INTO alertas (user_id, tipo, mensagem) VALUES (?, ?, ?)',
          [row[0], tipo, mensagem]
        );
      } catch (e) { /* ignore */ }
    });

    database.save();
  } catch (err) {
    console.error('[MASTER] saveAlertForAllUsers error:', err.message);
  }
}

function monitorSystem() {
  try {
    var db = database.getDb();
    if (!db) return null;

    var stats = {
      timestamp: new Date().toISOString(),
      memory: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      uptime: Math.round(process.uptime()),
    };

    try {
      var knowledge = require('./knowledge');
      var allClubes = knowledge.getAllClubes();
      allClubes.forEach(function (clube) {
        try {
          var fishData = knowledge.getFishScore(clube.clube);
          if (fishData && fishData.score >= 70) {
            var normalizedScore = Math.round(fishData.score / 10);
            if (normalizedScore > 7) {
              eventBus.emitir('fish.alert', {
                clube: clube.clube,
                app: clube.app,
                fishScore: normalizedScore,
              });
            }
          }
        } catch (e) { /* ignore */ }
      });
    } catch (e) { /* ignore */ }

    eventBus.emitir('master.analise', stats);
    return stats;
  } catch (err) {
    console.error('[MASTER] Monitor error:', err.message);
    return null;
  }
}

function generateReport() {
  try {
    var db = database.getDb();
    var report = {
      timestamp: new Date().toISOString(),
      versao: 'Table Selection Mobile v1.0',
      autonomia: config.master.autonomyLevel,
      sistema: {
        memoria_mb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        uptime_min: Math.round(process.uptime() / 60),
      },
      crm: {
        total_leads: 0,
        conversas_hoje: 0,
      },
      eventos: {
        total: eventBus.logs.length,
      },
    };

    if (db) {
      try {
        var totalLeads = db.exec('SELECT COUNT(*) FROM clientes');
        if (totalLeads.length > 0) {
          report.crm.total_leads = totalLeads[0].values[0][0];
        }
      } catch (e) { /* ignore */ }

      try {
        var convsHoje = db.exec("SELECT COUNT(DISTINCT phone) FROM conversas WHERE timestamp >= date('now')");
        if (convsHoje.length > 0) {
          report.crm.conversas_hoje = convsHoje[0].values[0][0];
        }
      } catch (e) { /* ignore */ }
    }

    return report;
  } catch (err) {
    console.error('[MASTER] Generate report error:', err.message);
    return { error: err.message, timestamp: new Date().toISOString() };
  }
}

function stop() {
  try {
    if (monitorInterval) clearInterval(monitorInterval);
    started = false;
    console.log('[MASTER] Agent stopped');
  } catch (err) {
    console.error('[MASTER] Stop error:', err.message);
  }
}

module.exports = {
  start: start,
  stop: stop,
  generateReport: generateReport,
  monitorSystem: monitorSystem,
};

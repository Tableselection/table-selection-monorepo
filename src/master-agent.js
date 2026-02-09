// ═══════════════════════════════════════════════════════
// MASTER AGENT — Orquestrador autonomo (Table Selection Pro)
// Monitoramento, relatorios, escalacao
// ═══════════════════════════════════════════════════════

const config = require('../config');
const eventBus = require('./event-bus');
const { getDb } = require('./database');

let reportInterval = null;
let monitorInterval = null;
let started = false;

// ─── AUTONOMY LEVELS ───────────────────────────────────

const autonomyActions = {
  baixo: ['monitor', 'report'],
  medio: ['monitor', 'report', 'followup', 'alert'],
  alto: ['monitor', 'report', 'followup', 'alert', 'auto-respond', 'escalate'],
};

function canPerform(action) {
  var level = config.master.autonomyLevel || 'medio';
  var allowed = autonomyActions[level] || autonomyActions.medio;
  return allowed.indexOf(action) !== -1;
}

// ─── START ─────────────────────────────────────────────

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
    console.log('[MASTER] Starting with autonomy level:', config.master.autonomyLevel);

    // Listen to events
    setupEventListeners();

    // Schedule report checks every minute
    reportInterval = setInterval(function () {
      checkScheduledReports();
    }, 60000);

    // Monitor system every 5 minutes
    monitorInterval = setInterval(function () {
      monitorSystem();
    }, 300000);

    eventBus.emitir('master.inicio', { autonomy: config.master.autonomyLevel });
    console.log('[MASTER] Agent started successfully');
  } catch (err) {
    console.error('[MASTER] Start error:', err.message);
  }
}

// ─── EVENT LISTENERS ───────────────────────────────────

function setupEventListeners() {
  try {
    eventBus.on('lead.novo', function (dados) {
      console.log('[MASTER] New lead detected:', dados.phone || 'unknown');
      if (canPerform('alert')) {
        eventBus.emitir('master.alerta', {
          tipo: 'novo_lead',
          mensagem: 'Novo lead: ' + (dados.phone || 'desconhecido'),
        });
      }
    });

    eventBus.on('agente.erro', function (dados) {
      console.log('[MASTER] Agent error detected:', dados.error || 'unknown');
      if (canPerform('escalate')) {
        eventBus.emitir('master.escalacao', {
          tipo: 'erro_agente',
          dados: dados,
        });
      }
    });

    eventBus.on('handoff.humano', function (dados) {
      console.log('[MASTER] Human handoff requested:', dados.phone || 'unknown');
      eventBus.emitir('master.alerta', {
        tipo: 'handoff',
        mensagem: 'Escalacao humana: ' + (dados.phone || 'desconhecido'),
      });
    });
  } catch (err) {
    console.error('[MASTER] Event listener setup error:', err.message);
  }
}

// ─── SCHEDULED REPORTS ─────────────────────────────────

function checkScheduledReports() {
  try {
    if (!canPerform('report')) return;

    var now = new Date();
    var currentTime = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

    var reportTimes = config.master.reportTimes || ['08:00', '20:00'];

    if (reportTimes.indexOf(currentTime) !== -1) {
      var report = generateReport();
      eventBus.emitir('master.relatorio', report);
      console.log('[MASTER] Scheduled report generated at', currentTime);
    }
  } catch (err) {
    console.error('[MASTER] Report check error:', err.message);
  }
}

// ─── SYSTEM MONITORING ─────────────────────────────────

function monitorSystem() {
  try {
    if (!canPerform('monitor')) return;

    var db = getDb();
    if (!db) return;

    var stats = {
      timestamp: new Date().toISOString(),
      memory: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      uptime: Math.round(process.uptime()),
    };

    // Count leads by status
    try {
      var leadResult = db.exec('SELECT status, COUNT(*) as total FROM clientes GROUP BY status');
      if (leadResult.length > 0) {
        stats.leads = {};
        leadResult[0].values.forEach(function (row) {
          stats.leads[row[0] || 'unknown'] = row[1];
        });
      }
    } catch (e) {
      stats.leads = {};
    }

    // Count conversations today
    try {
      var convResult = db.exec(
        "SELECT COUNT(DISTINCT phone) as total FROM conversas WHERE timestamp >= date('now')"
      );
      if (convResult.length > 0) {
        stats.conversationsToday = convResult[0].values[0][0];
      }
    } catch (e) {
      stats.conversationsToday = 0;
    }

    // Count recent events
    stats.recentEvents = eventBus.obterLogs(10).length;

    eventBus.emitir('master.analise', stats);
    return stats;
  } catch (err) {
    console.error('[MASTER] Monitor error:', err.message);
    return null;
  }
}

// ─── GENERATE REPORT ───────────────────────────────────

function generateReport() {
  try {
    var db = getDb();
    var report = {
      timestamp: new Date().toISOString(),
      versao: 'Table Selection Pro v1.0',
      autonomia: config.master.autonomyLevel,
      sistema: {
        memoria_mb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        uptime_min: Math.round(process.uptime() / 60),
      },
      crm: {
        total_leads: 0,
        leads_hoje: 0,
        conversas_hoje: 0,
      },
      eventos: {
        total: eventBus.logs.length,
        ultimos_erros: eventBus.obterLogsPorTipo('agente.erro', 5).length,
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
        var leadsHoje = db.exec("SELECT COUNT(*) FROM clientes WHERE criado_em >= date('now')");
        if (leadsHoje.length > 0) {
          report.crm.leads_hoje = leadsHoje[0].values[0][0];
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

// ─── STOP ──────────────────────────────────────────────

function stop() {
  try {
    if (reportInterval) clearInterval(reportInterval);
    if (monitorInterval) clearInterval(monitorInterval);
    started = false;
    console.log('[MASTER] Agent stopped');
  } catch (err) {
    console.error('[MASTER] Stop error:', err.message);
  }
}

module.exports = {
  start,
  stop,
  generateReport,
  monitorSystem,
};

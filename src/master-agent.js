// ═══════════════════════════════════════════════════════
// MASTER AGENT v2.0 — Orquestrador Autonomo Enterprise
// Monitoramento, relatorios, leads, marketing approval,
// team performance tracking
// Table Selection Enterprise
// ═══════════════════════════════════════════════════════

var config = require('../config');
var eventBus = require('./event-bus');
var database = require('./database');

var reportInterval = null;
var monitorInterval = null;
var approvalInterval = null;
var started = false;

// ─── AUTONOMY LEVELS ───────────────────────────────────

var autonomyActions = {
  baixo: ['monitor', 'report'],
  medio: ['monitor', 'report', 'followup', 'alert', 'team-track'],
  alto: ['monitor', 'report', 'followup', 'alert', 'auto-respond', 'escalate', 'team-track', 'marketing-approve', 'auto-schedule'],
};

function canPerform(action) {
  try {
    var level = config.master.autonomyLevel || 'medio';
    var allowed = autonomyActions[level] || autonomyActions.medio;
    return allowed.indexOf(action) !== -1;
  } catch (err) {
    return false;
  }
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
    console.log('[MASTER] Starting v2.0 with autonomy level:', config.master.autonomyLevel);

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

    // Check marketing approval queue every 10 minutes
    if (canPerform('marketing-approve')) {
      approvalInterval = setInterval(function () {
        checkApprovalQueue();
      }, 600000);
    }

    eventBus.emitir('master.inicio', { autonomy: config.master.autonomyLevel, version: '2.0' });
    console.log('[MASTER] Agent v2.0 started successfully');
  } catch (err) {
    console.error('[MASTER] Start error:', err.message);
  }
}

// ─── EVENT LISTENERS ───────────────────────────────────

function setupEventListeners() {
  try {
    eventBus.on('lead.novo', function (dados) {
      try {
        console.log('[MASTER] New lead detected:', dados.phone || 'unknown');
        if (canPerform('alert')) {
          eventBus.emitir('master.alerta', {
            tipo: 'novo_lead',
            mensagem: 'Novo lead: ' + (dados.phone || 'desconhecido'),
            org_id: dados.org_id || 1,
          });
        }
      } catch (err) {
        console.error('[MASTER] lead.novo handler error:', err.message);
      }
    });

    eventBus.on('agente.erro', function (dados) {
      try {
        console.log('[MASTER] Agent error detected:', dados.error || 'unknown');
        if (canPerform('escalate')) {
          eventBus.emitir('master.escalacao', {
            tipo: 'erro_agente',
            dados: dados,
          });
        }
      } catch (err) {
        console.error('[MASTER] agente.erro handler error:', err.message);
      }
    });

    eventBus.on('handoff.humano', function (dados) {
      try {
        console.log('[MASTER] Human handoff requested:', dados.phone || 'unknown');
        eventBus.emitir('master.alerta', {
          tipo: 'handoff',
          mensagem: 'Escalacao humana: ' + (dados.phone || 'desconhecido'),
        });
      } catch (err) {
        console.error('[MASTER] handoff handler error:', err.message);
      }
    });

    eventBus.on('post.gerado', function (dados) {
      try {
        console.log('[MASTER] Marketing post generated');
        if (canPerform('marketing-approve')) {
          autoApproveContent(dados);
        }
      } catch (err) {
        console.error('[MASTER] post.gerado handler error:', err.message);
      }
    });

    eventBus.on('team.bankroll_update', function (dados) {
      try {
        if (canPerform('team-track')) {
          trackTeamPerformance(dados);
        }
      } catch (err) {
        console.error('[MASTER] team handler error:', err.message);
      }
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

    var db = database.getDb();
    if (!db) return;

    var stats = {
      timestamp: new Date().toISOString(),
      memory: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      uptime: Math.round(process.uptime()),
      leads: {},
      conversationsToday: 0,
      teamMembers: 0,
      pendingContent: 0,
    };

    // Count leads by status
    try {
      var leadResult = db.exec('SELECT status, COUNT(*) as total FROM clientes GROUP BY status');
      if (leadResult.length > 0) {
        leadResult[0].values.forEach(function (row) {
          stats.leads[row[0] || 'unknown'] = row[1];
        });
      }
    } catch (e) { /* ignore */ }

    // Count conversations today
    try {
      var convResult = db.exec("SELECT COUNT(DISTINCT phone) as total FROM conversas WHERE timestamp >= date('now')");
      if (convResult.length > 0) {
        stats.conversationsToday = convResult[0].values[0][0];
      }
    } catch (e) { /* ignore */ }

    // Count team members
    try {
      var teamResult = db.exec('SELECT COUNT(*) FROM team_members');
      if (teamResult.length > 0) {
        stats.teamMembers = teamResult[0].values[0][0];
      }
    } catch (e) { /* ignore */ }

    // Count pending marketing content
    try {
      var mkResult = db.exec("SELECT COUNT(*) FROM marketing_content WHERE status = 'rascunho'");
      if (mkResult.length > 0) {
        stats.pendingContent = mkResult[0].values[0][0];
      }
    } catch (e) { /* ignore */ }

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
    var db = database.getDb();
    var report = {
      timestamp: new Date().toISOString(),
      versao: 'Table Selection Enterprise v1.0',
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
      team: {
        total_members: 0,
        total_bankroll: 0,
        total_profit: 0,
      },
      marketing: {
        pending_content: 0,
        published_content: 0,
      },
      eventos: {
        total: eventBus.logs.length,
        ultimos_erros: eventBus.obterLogsPorTipo('agente.erro', 5).length,
      },
    };

    if (db) {
      // CRM stats
      try {
        var totalLeads = db.exec('SELECT COUNT(*) FROM clientes');
        if (totalLeads.length > 0) report.crm.total_leads = totalLeads[0].values[0][0];
      } catch (e) { /* ignore */ }

      try {
        var leadsHoje = db.exec("SELECT COUNT(*) FROM clientes WHERE criado_em >= date('now')");
        if (leadsHoje.length > 0) report.crm.leads_hoje = leadsHoje[0].values[0][0];
      } catch (e) { /* ignore */ }

      try {
        var convsHoje = db.exec("SELECT COUNT(DISTINCT phone) FROM conversas WHERE timestamp >= date('now')");
        if (convsHoje.length > 0) report.crm.conversas_hoje = convsHoje[0].values[0][0];
      } catch (e) { /* ignore */ }

      // Team stats
      try {
        var teamStats = db.exec('SELECT COUNT(*), COALESCE(SUM(bankroll),0), COALESCE(SUM(profit_loss),0) FROM team_members');
        if (teamStats.length > 0) {
          report.team.total_members = teamStats[0].values[0][0];
          report.team.total_bankroll = teamStats[0].values[0][1];
          report.team.total_profit = teamStats[0].values[0][2];
        }
      } catch (e) { /* ignore */ }

      // Marketing stats
      try {
        var pendingMk = db.exec("SELECT COUNT(*) FROM marketing_content WHERE status = 'rascunho'");
        if (pendingMk.length > 0) report.marketing.pending_content = pendingMk[0].values[0][0];
      } catch (e) { /* ignore */ }

      try {
        var pubMk = db.exec("SELECT COUNT(*) FROM marketing_content WHERE status = 'publicado'");
        if (pubMk.length > 0) report.marketing.published_content = pubMk[0].values[0][0];
      } catch (e) { /* ignore */ }
    }

    return report;
  } catch (err) {
    console.error('[MASTER] Generate report error:', err.message);
    return { error: err.message, timestamp: new Date().toISOString() };
  }
}

// ─── MARKETING APPROVAL ────────────────────────────────

function checkApprovalQueue() {
  try {
    var db = database.getDb();
    if (!db) return;

    var result = db.exec("SELECT id, tipo, conteudo FROM marketing_content WHERE status = 'pendente_aprovacao' ORDER BY criado_em ASC LIMIT 5");
    if (!result.length || !result[0].values.length) return;

    result[0].values.forEach(function (row) {
      eventBus.emitir('master.alerta', {
        tipo: 'marketing_pendente',
        mensagem: 'Conteudo #' + row[0] + ' (' + row[1] + ') aguardando aprovacao',
        contentId: row[0],
      });
    });

    console.log('[MASTER] ' + result[0].values.length + ' marketing items pending approval');
  } catch (err) {
    console.error('[MASTER] Approval queue error:', err.message);
  }
}

function autoApproveContent(dados) {
  try {
    if (!dados || !dados.id) return;
    var db = database.getDb();
    if (!db) return;

    db.run("UPDATE marketing_content SET status = 'aprovado' WHERE id = ?", [dados.id]);
    database.save();
    console.log('[MASTER] Auto-approved content #' + dados.id);
  } catch (err) {
    console.error('[MASTER] Auto-approve error:', err.message);
  }
}

// ─── TEAM PERFORMANCE TRACKING ─────────────────────────

function trackTeamPerformance(dados) {
  try {
    if (!dados || !dados.memberId) return;

    var db = database.getDb();
    if (!db) return;

    var result = db.exec('SELECT profit_loss, sessions_count FROM team_members WHERE id = ?', [dados.memberId]);
    if (!result.length || !result[0].values.length) return;

    var profitLoss = result[0].values[0][0] || 0;
    var sessions = result[0].values[0][1] || 0;

    // Alert on big losses
    if (profitLoss < -5000) {
      eventBus.emitir('master.alerta', {
        tipo: 'team_alert',
        mensagem: 'Membro #' + dados.memberId + ' com prejuizo de R$' + Math.abs(profitLoss).toFixed(2),
        severity: 'alta',
      });
    }

    console.log('[MASTER] Team member #' + dados.memberId + ' tracked: P/L=' + profitLoss + ', sessions=' + sessions);
  } catch (err) {
    console.error('[MASTER] Team tracking error:', err.message);
  }
}

// ─── STOP ──────────────────────────────────────────────

function stop() {
  try {
    if (reportInterval) clearInterval(reportInterval);
    if (monitorInterval) clearInterval(monitorInterval);
    if (approvalInterval) clearInterval(approvalInterval);
    reportInterval = null;
    monitorInterval = null;
    approvalInterval = null;
    started = false;
    console.log('[MASTER] Agent v2.0 stopped');
  } catch (err) {
    console.error('[MASTER] Stop error:', err.message);
  }
}

module.exports = {
  start: start,
  stop: stop,
  generateReport: generateReport,
  monitorSystem: monitorSystem,
  checkApprovalQueue: checkApprovalQueue,
};

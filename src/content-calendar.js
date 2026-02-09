// ═══════════════════════════════════════════════════════
// CONTENT CALENDAR — 14 posts/week calendar manager
// Table Selection Enterprise v1.0
// ═══════════════════════════════════════════════════════

var database = require('./database');
var eventBus = require('./event-bus');

// ─── WEEKLY TEMPLATE (14 posts/week) ───────────────────

var weekTemplate = [
  { day: 0, slots: [{ time: '10:00', tipo: 'post', tema: 'resumo_semanal' }, { time: '18:00', tipo: 'story', tema: 'motivacional' }] },
  { day: 1, slots: [{ time: '10:00', tipo: 'post', tema: 'dicas_nlh' }, { time: '18:00', tipo: 'story', tema: 'clube_destaque' }] },
  { day: 2, slots: [{ time: '10:00', tipo: 'carousel', tema: 'tutorial_deposito' }, { time: '18:00', tipo: 'story', tema: 'humor_poker' }] },
  { day: 3, slots: [{ time: '10:00', tipo: 'reel', tema: 'dicas_torneio' }, { time: '18:00', tipo: 'story', tema: 'depoimento_jogador' }] },
  { day: 4, slots: [{ time: '10:00', tipo: 'post', tema: 'rakeback_explicacao' }, { time: '18:00', tipo: 'story', tema: 'promocao_rakeback' }] },
  { day: 5, slots: [{ time: '10:00', tipo: 'carousel', tema: 'app_comparativo' }, { time: '18:00', tipo: 'story', tema: 'ranking_jogadores' }] },
  { day: 6, slots: [{ time: '10:00', tipo: 'post', tema: 'calendario_torneios' }, { time: '18:00', tipo: 'reel', tema: 'historia_sucesso' }] },
];

// ─── GET WEEK CALENDAR ─────────────────────────────────

/**
 * Get this week's planned content
 * @param {number} orgId - Organization ID
 * @returns {object}
 */
function getWeekCalendar(orgId) {
  try {
    var db = database.getDb();
    if (!db) return { days: [], template: weekTemplate };

    var oid = orgId || 1;
    var today = new Date();
    var dayOfWeek = today.getDay();
    var monday = new Date(today);
    monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    var sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    var startDate = monday.toISOString().split('T')[0];
    var endDate = sunday.toISOString().split('T')[0];

    var scheduled = database.all(
      "SELECT * FROM marketing_content WHERE org_id = ? AND agendado_para >= ? AND agendado_para <= ? ORDER BY agendado_para ASC",
      [oid, startDate, endDate]
    );

    // Build day-by-day view
    var days = [];
    for (var d = 0; d < 7; d++) {
      var dt = new Date(monday);
      dt.setDate(monday.getDate() + d);
      var dateStr = dt.toISOString().split('T')[0];

      var dayPosts = scheduled.filter(function (p) {
        return p.agendado_para && p.agendado_para.startsWith(dateStr);
      });

      days.push({
        date: dateStr,
        dayIndex: d,
        template: weekTemplate[d],
        scheduled: dayPosts,
      });
    }

    return {
      week_start: startDate,
      week_end: endDate,
      days: days,
      total_scheduled: scheduled.length,
      total_template: 14,
    };
  } catch (err) {
    console.error('[CALENDAR] getWeekCalendar error:', err.message);
    return { days: [], error: err.message };
  }
}

// ─── SCHEDULE POST ─────────────────────────────────────

/**
 * Schedule a post for a specific date
 * @param {object} content - { tipo, conteudo, org_id }
 * @param {string} date - ISO date string (YYYY-MM-DD or YYYY-MM-DDTHH:MM)
 * @returns {object}
 */
function schedulePost(content, date) {
  try {
    var db = database.getDb();
    if (!db) return { error: 'Database nao disponivel' };

    var orgId = (content && content.org_id) || 1;
    var tipo = (content && content.tipo) || 'post';
    var conteudo = (content && content.conteudo) || '';

    if (typeof conteudo === 'object') {
      conteudo = JSON.stringify(conteudo);
    }

    db.run(
      "INSERT INTO marketing_content (org_id, tipo, conteudo, status, agendado_para) VALUES (?, ?, ?, 'agendado', ?)",
      [orgId, tipo, conteudo, date || null]
    );
    database.save();

    eventBus.emitir('post.agendado', { tipo: tipo, date: date, org_id: orgId });
    return { success: true, date: date, tipo: tipo };
  } catch (err) {
    console.error('[CALENDAR] schedulePost error:', err.message);
    return { error: err.message };
  }
}

// ─── APPROVAL QUEUE ────────────────────────────────────

/**
 * Get posts pending admin approval
 * @param {number} orgId - Organization ID
 * @returns {Array}
 */
function getApprovalQueue(orgId) {
  try {
    return database.all(
      "SELECT * FROM marketing_content WHERE org_id = ? AND status IN ('rascunho', 'pendente_aprovacao') ORDER BY criado_em DESC",
      [orgId || 1]
    );
  } catch (err) {
    console.error('[CALENDAR] getApprovalQueue error:', err.message);
    return [];
  }
}

/**
 * Approve a post
 * @param {number} id - Content ID
 * @returns {object}
 */
function approvePost(id) {
  try {
    var db = database.getDb();
    if (!db) return { error: 'Database nao disponivel' };

    db.run("UPDATE marketing_content SET status = 'aprovado' WHERE id = ?", [id]);
    database.save();

    eventBus.emitir('post.aprovado', { id: id });
    return { success: true, id: id, status: 'aprovado' };
  } catch (err) {
    console.error('[CALENDAR] approvePost error:', err.message);
    return { error: err.message };
  }
}

/**
 * Reject a post
 * @param {number} id - Content ID
 * @returns {object}
 */
function rejectPost(id) {
  try {
    var db = database.getDb();
    if (!db) return { error: 'Database nao disponivel' };

    db.run("UPDATE marketing_content SET status = 'rejeitado' WHERE id = ?", [id]);
    database.save();

    eventBus.emitir('post.rejeitado', { id: id });
    return { success: true, id: id, status: 'rejeitado' };
  } catch (err) {
    console.error('[CALENDAR] rejectPost error:', err.message);
    return { error: err.message };
  }
}

module.exports = {
  getWeekCalendar: getWeekCalendar,
  schedulePost: schedulePost,
  getApprovalQueue: getApprovalQueue,
  approvePost: approvePost,
  rejectPost: rejectPost,
  weekTemplate: weekTemplate,
};

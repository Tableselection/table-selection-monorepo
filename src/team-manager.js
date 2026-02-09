// ═══════════════════════════════════════════════════════
// TEAM MANAGER — Team management module
// Table Selection Enterprise v1.0
// Bankroll tracking, performance, member management
// ═══════════════════════════════════════════════════════

var database = require('./database');
var eventBus = require('./event-bus');
var config = require('../config');

// ─── ADD MEMBER ────────────────────────────────────────

/**
 * Add a team member to an organization
 * @param {number} orgId - Organization ID
 * @param {object} member - { name, email, role, bankroll }
 * @returns {object}
 */
function addMember(orgId, member) {
  try {
    var db = database.getDb();
    if (!db) return { error: 'Database nao disponivel' };

    // Check team limit
    var countResult = db.exec('SELECT COUNT(*) FROM team_members WHERE org_id = ?', [orgId]);
    var currentCount = (countResult.length > 0 && countResult[0].values.length > 0) ? countResult[0].values[0][0] : 0;
    var maxMembers = config.organization.teamMaxMembers || 50;

    if (currentCount >= maxMembers) {
      return { error: 'Limite de membros atingido (' + maxMembers + ')' };
    }

    db.run(
      'INSERT INTO team_members (org_id, name, email, role, bankroll) VALUES (?, ?, ?, ?, ?)',
      [orgId, member.name || '', member.email || '', member.role || 'player', member.bankroll || 0]
    );
    database.save();

    // Get the inserted member
    var result = db.exec('SELECT * FROM team_members WHERE org_id = ? ORDER BY id DESC LIMIT 1', [orgId]);
    var newMember = null;
    if (result.length > 0 && result[0].values.length > 0) {
      var cols = result[0].columns;
      var row = result[0].values[0];
      newMember = {};
      cols.forEach(function (c, i) { newMember[c] = row[i]; });
    }

    eventBus.emitir('team.membro_adicionado', { org_id: orgId, name: member.name });
    return { success: true, member: newMember };
  } catch (err) {
    console.error('[TEAM] addMember error:', err.message);
    return { error: err.message };
  }
}

// ─── REMOVE MEMBER ─────────────────────────────────────

/**
 * Remove a team member
 * @param {number} orgId - Organization ID
 * @param {number} memberId - Member ID
 * @returns {object}
 */
function removeMember(orgId, memberId) {
  try {
    var db = database.getDb();
    if (!db) return { error: 'Database nao disponivel' };

    db.run('DELETE FROM team_members WHERE id = ? AND org_id = ?', [memberId, orgId]);
    database.save();

    eventBus.emitir('team.membro_removido', { org_id: orgId, member_id: memberId });
    return { success: true, removed: memberId };
  } catch (err) {
    console.error('[TEAM] removeMember error:', err.message);
    return { error: err.message };
  }
}

// ─── UPDATE BANKROLL ───────────────────────────────────

/**
 * Update a team member's bankroll
 * @param {number} orgId - Organization ID
 * @param {number} memberId - Member ID
 * @param {number} amount - Amount to add/subtract
 * @param {string} type - 'deposito', 'saque', 'lucro', 'prejuizo'
 * @returns {object}
 */
function updateBankroll(orgId, memberId, amount, type) {
  try {
    var db = database.getDb();
    if (!db) return { error: 'Database nao disponivel' };

    var result = db.exec('SELECT bankroll, profit_loss, sessions_count FROM team_members WHERE id = ? AND org_id = ?', [memberId, orgId]);
    if (!result.length || !result[0].values.length) {
      return { error: 'Membro nao encontrado' };
    }

    var currentBankroll = result[0].values[0][0] || 0;
    var currentPL = result[0].values[0][1] || 0;
    var sessions = result[0].values[0][2] || 0;

    var newBankroll = currentBankroll;
    var newPL = currentPL;
    var parsedAmount = parseFloat(amount) || 0;

    if (type === 'deposito') {
      newBankroll += parsedAmount;
    } else if (type === 'saque') {
      newBankroll -= parsedAmount;
    } else if (type === 'lucro') {
      newBankroll += parsedAmount;
      newPL += parsedAmount;
      sessions += 1;
    } else if (type === 'prejuizo') {
      newBankroll -= parsedAmount;
      newPL -= parsedAmount;
      sessions += 1;
    } else {
      newBankroll += parsedAmount;
    }

    db.run(
      'UPDATE team_members SET bankroll = ?, profit_loss = ?, sessions_count = ? WHERE id = ? AND org_id = ?',
      [newBankroll, newPL, sessions, memberId, orgId]
    );
    database.save();

    eventBus.emitir('team.bankroll_update', {
      org_id: orgId,
      memberId: memberId,
      type: type,
      amount: parsedAmount,
      newBankroll: newBankroll,
    });

    return {
      success: true,
      member_id: memberId,
      bankroll: newBankroll,
      profit_loss: newPL,
      sessions: sessions,
    };
  } catch (err) {
    console.error('[TEAM] updateBankroll error:', err.message);
    return { error: err.message };
  }
}

// ─── GET TEAM STATS ────────────────────────────────────

/**
 * Get aggregate team performance stats
 * @param {number} orgId - Organization ID
 * @returns {object}
 */
function getTeamStats(orgId) {
  try {
    var db = database.getDb();
    if (!db) return { error: 'Database nao disponivel' };

    var result = db.exec(
      'SELECT COUNT(*) as total, COALESCE(SUM(bankroll),0) as total_bankroll, ' +
      'COALESCE(SUM(profit_loss),0) as total_pl, COALESCE(SUM(sessions_count),0) as total_sessions, ' +
      'COALESCE(AVG(profit_loss),0) as avg_pl, COALESCE(MAX(profit_loss),0) as best_pl, ' +
      'COALESCE(MIN(profit_loss),0) as worst_pl ' +
      'FROM team_members WHERE org_id = ?',
      [orgId]
    );

    if (!result.length || !result[0].values.length) {
      return { total: 0, total_bankroll: 0, total_pl: 0, total_sessions: 0 };
    }

    var cols = result[0].columns;
    var row = result[0].values[0];
    var stats = {};
    cols.forEach(function (c, i) { stats[c] = row[i]; });

    return stats;
  } catch (err) {
    console.error('[TEAM] getTeamStats error:', err.message);
    return { error: err.message };
  }
}

// ─── GET TEAM REPORT ───────────────────────────────────

/**
 * Get detailed team report
 * @param {number} orgId - Organization ID
 * @returns {object}
 */
function getTeamReport(orgId) {
  try {
    var stats = getTeamStats(orgId);
    var members = listMembers(orgId);

    // Sort by profit/loss descending
    var sorted = members.slice().sort(function (a, b) {
      return (b.profit_loss || 0) - (a.profit_loss || 0);
    });

    var profitable = members.filter(function (m) { return (m.profit_loss || 0) > 0; });
    var unprofitable = members.filter(function (m) { return (m.profit_loss || 0) < 0; });

    return {
      stats: stats,
      ranking: sorted,
      profitable_count: profitable.length,
      unprofitable_count: unprofitable.length,
      total_members: members.length,
      generated_at: new Date().toISOString(),
    };
  } catch (err) {
    console.error('[TEAM] getTeamReport error:', err.message);
    return { error: err.message };
  }
}

// ─── GET MEMBER ────────────────────────────────────────

/**
 * Get a specific team member
 * @param {number} orgId - Organization ID
 * @param {number} memberId - Member ID
 * @returns {object|null}
 */
function getMember(orgId, memberId) {
  try {
    return database.get(
      'SELECT * FROM team_members WHERE id = ? AND org_id = ?',
      [memberId, orgId]
    );
  } catch (err) {
    console.error('[TEAM] getMember error:', err.message);
    return null;
  }
}

// ─── LIST MEMBERS ──────────────────────────────────────

/**
 * List all team members for an organization
 * @param {number} orgId - Organization ID
 * @returns {Array}
 */
function listMembers(orgId) {
  try {
    return database.all(
      'SELECT * FROM team_members WHERE org_id = ? ORDER BY name ASC',
      [orgId]
    );
  } catch (err) {
    console.error('[TEAM] listMembers error:', err.message);
    return [];
  }
}

module.exports = {
  addMember: addMember,
  removeMember: removeMember,
  updateBankroll: updateBankroll,
  getTeamStats: getTeamStats,
  getTeamReport: getTeamReport,
  getMember: getMember,
  listMembers: listMembers,
};

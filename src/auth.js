// ═══════════════════════════════════════════════════════
// AUTH — JWT + roles + plan middleware
// Table Selection Enterprise v1.0
// ═══════════════════════════════════════════════════════

var jwt = require('jsonwebtoken');
var config = require('../config');

var SECRET = config.server.jwtSecret;

/**
 * Generate JWT token for a user
 * @param {object} user - { id, email, role, org_id, plan }
 * @returns {string|null}
 */
function generateToken(user) {
  try {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role || 'player',
        org_id: user.org_id || null,
        plan: user.plan || 'enterprise',
      },
      SECRET,
      { expiresIn: config.server.jwtExpiresIn || '7d' }
    );
  } catch (err) {
    console.error('[AUTH] Token generation error:', err.message);
    return null;
  }
}

/**
 * Auth middleware — verifies JWT and attaches user to req
 */
function authMiddleware(req, res, next) {
  try {
    var header = req.headers.authorization;
    if (!header) {
      return res.status(401).json({ error: 'Token nao fornecido' });
    }
    var token = header.replace('Bearer ', '');
    var decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token invalido' });
  }
}

/**
 * Role-based access control middleware
 * Checks if user role is in the allowed roles array
 * @param {string[]} roles - Array of allowed roles (e.g. ['admin', 'manager'])
 */
function requireRole(roles) {
  return function (req, res, next) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Nao autenticado' });
      }

      var userRole = req.user.role || 'player';
      if (roles.indexOf(userRole) === -1) {
        return res.status(403).json({
          error: 'Permissao insuficiente',
          required: roles,
          current: userRole,
        });
      }

      next();
    } catch (err) {
      console.error('[AUTH] Role check error:', err.message);
      return res.status(500).json({ error: 'Erro ao verificar permissao' });
    }
  };
}

/**
 * Plan-based access control middleware
 * Plan hierarchy: free < pro < enterprise
 * @param {string} requiredPlan - minimum plan required
 */
function requirePlan(requiredPlan) {
  var planLevels = { free: 0, pro: 1, enterprise: 2 };

  return function (req, res, next) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Nao autenticado' });
      }

      var userLevel = planLevels[req.user.plan] || 0;
      var requiredLevel = planLevels[requiredPlan] || 0;

      if (userLevel < requiredLevel) {
        return res.status(403).json({
          error: 'Plano insuficiente',
          required: requiredPlan,
          current: req.user.plan || 'free',
        });
      }

      next();
    } catch (err) {
      console.error('[AUTH] Plan check error:', err.message);
      return res.status(500).json({ error: 'Erro ao verificar plano' });
    }
  };
}

module.exports = {
  generateToken: generateToken,
  authMiddleware: authMiddleware,
  requireRole: requireRole,
  requirePlan: requirePlan,
};

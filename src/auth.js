// ═══════════════════════════════════════════════════════
// AUTH — Table Selection Pro (JWT + plan middleware)
// ═══════════════════════════════════════════════════════

const jwt = require('jsonwebtoken');
const config = require('../config');

const SECRET = config.server.jwtSecret;

function generateToken(user) {
  try {
    return jwt.sign(
      { id: user.id, email: user.email, plan: user.plan || 'free' },
      SECRET,
      { expiresIn: '7d' }
    );
  } catch (err) {
    console.error('[AUTH] Token generation error:', err.message);
    return null;
  }
}

function authMiddleware(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header) {
      return res.status(401).json({ error: 'Token nao fornecido' });
    }
    const token = header.replace('Bearer ', '');
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token invalido' });
  }
}

/**
 * Middleware that checks if the user has a specific plan level
 * Plan hierarchy: free < pro < vip
 * @param {string} requiredPlan - minimum plan required ('pro' or 'vip')
 */
function requirePlan(requiredPlan) {
  const planLevels = { free: 0, pro: 1, vip: 2 };

  return function (req, res, next) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Nao autenticado' });
      }

      const userLevel = planLevels[req.user.plan] || 0;
      const requiredLevel = planLevels[requiredPlan] || 0;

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

module.exports = { generateToken, authMiddleware, requirePlan };

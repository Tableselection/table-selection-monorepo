// ===================================================
// AUTH — JWT authentication (Table Selection Mobile)
// ===================================================

var jwt = require('jsonwebtoken');
var SECRET = process.env.JWT_SECRET || 'ts-mobile-default-secret';

function generateToken(user) {
  try {
    return jwt.sign(
      { id: user.id, email: user.email, plan: user.plan },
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
    var header = req.headers.authorization;
    if (!header) return res.status(401).json({ error: 'Token nao fornecido' });
    var token = header.replace('Bearer ', '');
    var decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token invalido' });
  }
}

module.exports = { generateToken: generateToken, authMiddleware: authMiddleware };

const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'ts-light-default-secret';

function generateToken(user) {
  return jwt.sign({ id: user.id, email: user.email, plan: user.plan }, SECRET, { expiresIn: '7d' });
}

function authMiddleware(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header) return res.status(401).json({ error: 'Token não fornecido' });
    const token = header.replace('Bearer ', '');
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido' });
  }
}

module.exports = { generateToken, authMiddleware };

const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const config = require('../config');
const db = require('./database');

/**
 * API Key authentication middleware.
 * Extracts key from Authorization: Bearer <key> or x-api-key header.
 */
function apiKeyAuth(req, res, next) {
  try {
    let apiKey = null;

    // Check Authorization header
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      apiKey = authHeader.slice(7).trim();
    }

    // Check x-api-key header
    if (!apiKey && req.headers['x-api-key']) {
      apiKey = req.headers['x-api-key'].trim();
    }

    if (!apiKey) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Provide API key via Authorization: Bearer <key> or x-api-key header',
      });
    }

    // Look up key in database
    const keyRecord = db.get(
      'SELECT ak.*, au.plan, au.email FROM api_keys ak JOIN api_users au ON ak.user_id = au.id WHERE ak.key = ?',
      [apiKey]
    );

    if (!keyRecord) {
      return res.status(401).json({
        error: 'Invalid API key',
        message: 'The provided API key is not valid',
      });
    }

    if (!keyRecord.active) {
      return res.status(403).json({
        error: 'API key revoked',
        message: 'This API key has been revoked',
      });
    }

    // Update last_used_at
    try {
      db.run('UPDATE api_keys SET last_used_at = datetime(\'now\') WHERE id = ?', [keyRecord.id]);
    } catch (e) {
      // Non-critical, continue
    }

    // Attach key info to request
    req.apiKey = keyRecord;
    req.userId = keyRecord.user_id;
    req.userPlan = keyRecord.plan || 'free';

    next();
  } catch (err) {
    console.error('[AUTH] API key auth error:', err.message);
    return res.status(500).json({ error: 'Authentication error' });
  }
}

/**
 * JWT authentication middleware for account management endpoints.
 */
function jwtAuth(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Provide JWT via Authorization: Bearer <token>',
      });
    }

    const token = authHeader.slice(7).trim();
    const decoded = jwt.verify(token, config.jwtSecret);

    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    req.userPlan = decoded.plan || 'free';

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    console.error('[AUTH] JWT auth error:', err.message);
    return res.status(500).json({ error: 'Authentication error' });
  }
}

/**
 * Generate a new API key for a user.
 */
function generateApiKey(userId, name, scopes) {
  try {
    const id = uuidv4();
    const key = 'ts_' + crypto.randomBytes(32).toString('hex');
    const scopesStr = JSON.stringify(scopes || ['tables:read']);

    // Look up user plan for rate limit
    const user = db.get('SELECT plan FROM api_users WHERE id = ?', [userId]);
    const plan = user ? user.plan : 'free';
    const rateLimit = config.rateLimits[plan] || config.rateLimits.free;

    db.run(
      'INSERT INTO api_keys (id, user_id, key, name, scopes, rate_limit, active) VALUES (?, ?, ?, ?, ?, ?, 1)',
      [id, userId, key, name || 'default', scopesStr, rateLimit]
    );

    return { id, key, name: name || 'default', scopes: scopes || ['tables:read'], rate_limit: rateLimit };
  } catch (err) {
    console.error('[AUTH] Generate API key error:', err.message);
    throw err;
  }
}

/**
 * Generate JWT token for a user.
 */
function generateToken(user) {
  try {
    return jwt.sign(
      { userId: user.id, email: user.email, plan: user.plan || 'free' },
      config.jwtSecret,
      { expiresIn: config.jwt.expiresIn }
    );
  } catch (err) {
    console.error('[AUTH] Generate token error:', err.message);
    throw err;
  }
}

/**
 * Hash a password using SHA-256 with salt.
 */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.createHash('sha256').update(salt + password).digest('hex');
  return salt + ':' + hash;
}

/**
 * Verify a password against a stored hash.
 */
function verifyPassword(password, storedHash) {
  try {
    const [salt, hash] = storedHash.split(':');
    const computed = crypto.createHash('sha256').update(salt + password).digest('hex');
    return computed === hash;
  } catch (err) {
    return false;
  }
}

module.exports = {
  apiKeyAuth,
  jwtAuth,
  generateApiKey,
  generateToken,
  hashPassword,
  verifyPassword,
};

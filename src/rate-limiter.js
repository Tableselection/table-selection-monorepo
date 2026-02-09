const config = require('../config');

// In-memory sliding window: Map<apiKeyId, { count, windowStart }>
const windows = new Map();

const WINDOW_MS = 60 * 1000; // 1 minute

/**
 * Get the rate limit for a given plan.
 * Returns 0 for unlimited (enterprise).
 */
function getLimitForPlan(plan) {
  const limit = config.rateLimits[plan];
  if (limit !== undefined) return limit;
  return config.rateLimits.free;
}

/**
 * Get current rate info for an API key.
 */
function getRateInfo(apiKey) {
  try {
    const plan = apiKey.plan || 'free';
    const limit = getLimitForPlan(plan);
    const keyId = apiKey.id;
    const now = Date.now();

    const entry = windows.get(keyId);
    if (!entry || now - entry.windowStart > WINDOW_MS) {
      return { limit, remaining: limit, reset: Math.ceil((now + WINDOW_MS) / 1000), used: 0 };
    }

    const remaining = limit === 0 ? Infinity : Math.max(0, limit - entry.count);
    const reset = Math.ceil((entry.windowStart + WINDOW_MS) / 1000);
    return { limit, remaining, reset, used: entry.count };
  } catch (err) {
    console.error('[RATE] getRateInfo error:', err.message);
    return { limit: 100, remaining: 100, reset: 0, used: 0 };
  }
}

/**
 * Rate limiter middleware.
 * Must be used after apiKeyAuth (needs req.apiKey).
 */
function rateLimiter(req, res, next) {
  try {
    if (!req.apiKey) {
      return res.status(401).json({ error: 'API key required for rate limiting' });
    }

    const plan = req.userPlan || 'free';
    const limit = getLimitForPlan(plan);
    const keyId = req.apiKey.id;
    const now = Date.now();

    // Unlimited plan — skip rate limiting
    if (limit === 0) {
      res.set('X-RateLimit-Limit', 'unlimited');
      res.set('X-RateLimit-Remaining', 'unlimited');
      res.set('X-RateLimit-Reset', '0');
      return next();
    }

    let entry = windows.get(keyId);

    // Reset window if expired
    if (!entry || now - entry.windowStart > WINDOW_MS) {
      entry = { count: 0, windowStart: now };
      windows.set(keyId, entry);
    }

    entry.count++;

    const remaining = Math.max(0, limit - entry.count);
    const reset = Math.ceil((entry.windowStart + WINDOW_MS) / 1000);

    // Set rate limit headers
    res.set('X-RateLimit-Limit', String(limit));
    res.set('X-RateLimit-Remaining', String(remaining));
    res.set('X-RateLimit-Reset', String(reset));

    if (entry.count > limit) {
      const retryAfter = Math.ceil((entry.windowStart + WINDOW_MS - now) / 1000);
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: `Plan "${plan}" allows ${limit} requests/minute. Retry after ${retryAfter}s.`,
        limit: limit,
        reset: reset,
        retry_after: retryAfter,
      });
    }

    next();
  } catch (err) {
    console.error('[RATE] Rate limiter error:', err.message);
    next();
  }
}

// Cleanup old windows every 5 minutes
setInterval(() => {
  try {
    const now = Date.now();
    for (const [key, entry] of windows) {
      if (now - entry.windowStart > WINDOW_MS * 2) {
        windows.delete(key);
      }
    }
  } catch (err) {
    // Silent cleanup
  }
}, 5 * 60 * 1000).unref();

module.exports = {
  rateLimiter,
  getRateInfo,
};

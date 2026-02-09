require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT || '3004', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'default-dev-secret-change-me',

  // Rate limits per minute by plan
  rateLimits: {
    free: parseInt(process.env.API_RATE_LIMIT_FREE || '100', 10),
    pro: parseInt(process.env.API_RATE_LIMIT_PRO || '1000', 10),
    enterprise: 0, // 0 = unlimited
  },

  // API settings
  api: {
    version: 'v1',
    name: 'Table Selection API',
    description: 'REST API for poker table selection — clubs, analytics, webhooks',
    docsUrl: '/api/v1/docs',
  },

  // Webhook settings
  webhooks: {
    maxRetries: 3,
    retryBaseDelayMs: 1000,
    timeoutMs: 10000,
    events: [
      'table.new_fish',
      'table.high_vpip',
      'alert.opportunity',
      'system.update',
    ],
  },

  // JWT settings
  jwt: {
    expiresIn: '7d',
  },
};

module.exports = config;

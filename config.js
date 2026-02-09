// ===================================================
// CONFIG — Table Selection Mobile v1.0
// ===================================================

var config = {
  server: {
    port: parseInt(process.env.PORT, 10) || 3005,
    env: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'ts-mobile-default-secret',
  },

  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    model: 'claude-sonnet-4-20250514',
    maxTokens: 2048,
  },

  whatsapp: {
    provider: process.env.WHATSAPP_PROVIDER || 'cloudapi',
    cloudApi: {
      phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
      accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
      verifyToken: process.env.WHATSAPP_VERIFY_TOKEN || 'ts-mobile-verify',
      apiVersion: process.env.WHATSAPP_API_VERSION || 'v22.0',
    },
  },

  agent: {
    name: process.env.AGENT_NAME || 'Table Selection Mobile',
    phone: process.env.AGENT_PHONE || '',
    adminPhone: process.env.ADMIN_PHONE || '',
    bufferTimeout: 8000,
    maxToolCalls: 5,
  },

  master: {
    enabled: process.env.MASTER_AGENT_ENABLED === 'true',
    autonomyLevel: process.env.MASTER_AUTONOMY_LEVEL || 'medio',
    reportTimes: ['08:00', '20:00'],
  },

  push: {
    vapidPublicKey: process.env.VAPID_PUBLIC_KEY || '',
    vapidPrivateKey: process.env.VAPID_PRIVATE_KEY || '',
    vapidEmail: process.env.VAPID_EMAIL || 'mailto:admin@tableselection.com',
  },
};

module.exports = config;

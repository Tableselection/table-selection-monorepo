// ═══════════════════════════════════════════════════════
// CONFIG — Table Selection Pro v1.0
// ═══════════════════════════════════════════════════════

const config = {
  server: {
    port: parseInt(process.env.PORT, 10) || 3002,
    env: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'ts-pro-default-secret',
  },

  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    model: 'claude-sonnet-4-20250514',
    maxTokens: 4096,
  },

  whatsapp: {
    provider: process.env.WHATSAPP_PROVIDER || 'cloudapi',
    cloudApi: {
      phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
      accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
      verifyToken: process.env.WHATSAPP_VERIFY_TOKEN || 'ts-pro-verify',
      apiVersion: process.env.WHATSAPP_API_VERSION || 'v22.0',
    },
  },

  agent: {
    name: process.env.AGENT_NAME || 'Table Selection Pro',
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

  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
    prices: {
      pro: process.env.STRIPE_PRICE_PRO || '',
      vip: process.env.STRIPE_PRICE_VIP || '',
    },
  },

  followUp: {
    intervalHours: 4,
    quietStart: 22,
    quietEnd: 8,
    maxAttempts: 2,
  },

  plans: {
    free: { name: 'Free', agents: 0, fishScore: false, alerts: false },
    pro: { name: 'Pro', agents: 3, fishScore: true, alerts: true },
    vip: { name: 'VIP', agents: 8, fishScore: true, alerts: true },
  },
};

module.exports = config;

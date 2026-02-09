// ═══════════════════════════════════════════════════════
// CONFIG — Table Selection Enterprise v1.0
// Multi-tenant, 8 agentes, team management, white-label
// ═══════════════════════════════════════════════════════

var config = {
  server: {
    port: parseInt(process.env.PORT, 10) || 3003,
    env: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'ts-enterprise-default-secret',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    model: 'claude-sonnet-4-20250514',
    maxTokens: 4096,
  },

  whatsapp: {
    provider: process.env.WHATSAPP_PROVIDER || 'cloudapi',
    silentMode: process.env.WHATSAPP_SILENT_MODE === 'true',
    cloudApi: {
      phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
      accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
      verifyToken: process.env.WHATSAPP_VERIFY_TOKEN || 'ts-enterprise-verify',
      apiVersion: process.env.WHATSAPP_API_VERSION || 'v22.0',
    },
  },

  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
    enabled: process.env.TELEGRAM_ENABLED === 'true',
  },

  instagram: {
    pageId: process.env.INSTAGRAM_PAGE_ID || '',
    accessToken: process.env.INSTAGRAM_ACCESS_TOKEN || '',
    enabled: process.env.INSTAGRAM_ENABLED === 'true',
  },

  agent: {
    name: process.env.AGENT_NAME || 'Table Selection Enterprise',
    phone: process.env.AGENT_PHONE || '',
    adminPhone: process.env.ADMIN_PHONE || '',
    bufferTimeout: 8000,
    maxToolCalls: 5,
  },

  master: {
    enabled: process.env.MASTER_AGENT_ENABLED === 'true',
    autonomyLevel: process.env.MASTER_AUTONOMY_LEVEL || 'alto',
    reportTimes: ['08:00', '20:00'],
  },

  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
    prices: {
      pro: process.env.STRIPE_PRICE_PRO || '',
      enterprise: process.env.STRIPE_PRICE_ENTERPRISE || '',
    },
  },

  followUp: {
    enabled: process.env.FOLLOWUP_ENABLED !== 'false',
    intervalHours: parseInt(process.env.FOLLOWUP_INTERVAL_HOURS, 10) || 4,
    quietStart: 22,
    quietEnd: 8,
    maxAttempts: 2,
  },

  organization: {
    name: process.env.ORG_NAME || 'Table Selection Poker',
    whiteLabelEnabled: process.env.WHITE_LABEL_ENABLED === 'true',
    teamMaxMembers: parseInt(process.env.TEAM_MAX_MEMBERS, 10) || 50,
  },

  plans: {
    free: { name: 'Free', agents: 0, fishScore: false, alerts: false, team: false, marketing: false },
    pro: { name: 'Pro', agents: 3, fishScore: true, alerts: true, team: false, marketing: false },
    enterprise: { name: 'Enterprise', agents: 8, fishScore: true, alerts: true, team: true, marketing: true },
  },

  dbPath: process.env.DB_PATH || './data/enterprise.db',
};

module.exports = config;

const config = require('../config');

function getOpenApiSpec() {
  return {
    openapi: '3.0.3',
    info: {
      title: config.api.name,
      description: config.api.description,
      version: '1.0.0',
      contact: { name: 'Table Selection', url: 'https://tableselection.com.br' },
    },
    servers: [
      { url: 'http://localhost:' + config.port, description: 'Local development' },
    ],
    security: [
      { ApiKeyAuth: [] },
    ],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-key',
          description: 'API key for authentication. Also accepted as Authorization: Bearer <key>.',
        },
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for account management endpoints.',
        },
      },
      schemas: {
        Table: {
          type: 'object',
          properties: {
            club_id: { type: 'string', example: '3323019' },
            app: { type: 'string', example: 'PPPoker' },
            clube: { type: 'string', example: 'Majinbuu' },
            union: { type: 'string', example: '388.0' },
            rakeback: { type: 'string', example: '80%' },
            chip_value: { type: 'string', example: '1 BRL' },
            traffic_stars: { type: 'string', example: '5' },
            stakes: { type: 'string', example: 'All Stakes' },
            modalidades: { type: 'string', example: 'NLH, PLO4, PLO5, PLO6, OFC, MTT, HU' },
            fish_score: { type: 'number', example: 85 },
          },
        },
        ApiKey: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            key: { type: 'string', example: 'ts_abc123...' },
            name: { type: 'string', example: 'my-app' },
            scopes: { type: 'array', items: { type: 'string' } },
            rate_limit: { type: 'integer', example: 100 },
          },
        },
        Webhook: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            url: { type: 'string', format: 'uri', example: 'https://myapp.com/webhook' },
            events: { type: 'array', items: { type: 'string' }, example: ['table.new_fish', 'alert.opportunity'] },
            active: { type: 'boolean', example: true },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' },
          },
        },
        AuthRegister: {
          type: 'object',
          required: ['email', 'password', 'name'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 6 },
            name: { type: 'string' },
          },
        },
        AuthLogin: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        },
        ClubAnalytics: {
          type: 'object',
          properties: {
            app: { type: 'string' },
            total_clubs: { type: 'integer' },
            avg_traffic: { type: 'number' },
            avg_fish_score: { type: 'number' },
          },
        },
      },
    },
    paths: {
      '/api/v1/auth/register': {
        post: {
          tags: ['Account Management'],
          summary: 'Create developer account',
          security: [],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { '$ref': '#/components/schemas/AuthRegister' } } },
          },
          responses: {
            '201': { description: 'Account created', content: { 'application/json': { schema: { type: 'object', properties: { token: { type: 'string' }, user: { type: 'object' } } } } } },
            '400': { description: 'Validation error' },
            '409': { description: 'Email already registered' },
          },
        },
      },
      '/api/v1/auth/login': {
        post: {
          tags: ['Account Management'],
          summary: 'Login and get JWT',
          security: [],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { '$ref': '#/components/schemas/AuthLogin' } } },
          },
          responses: {
            '200': { description: 'Login successful', content: { 'application/json': { schema: { type: 'object', properties: { token: { type: 'string' }, user: { type: 'object' } } } } } },
            '401': { description: 'Invalid credentials' },
          },
        },
      },
      '/api/v1/auth/api-keys': {
        post: {
          tags: ['Account Management'],
          summary: 'Generate new API key',
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' }, scopes: { type: 'array', items: { type: 'string' } } } } } },
          },
          responses: {
            '201': { description: 'API key created', content: { 'application/json': { schema: { '$ref': '#/components/schemas/ApiKey' } } } },
          },
        },
        get: {
          tags: ['Account Management'],
          summary: 'List API keys',
          security: [{ BearerAuth: [] }],
          responses: {
            '200': { description: 'List of API keys', content: { 'application/json': { schema: { type: 'array', items: { '$ref': '#/components/schemas/ApiKey' } } } } },
          },
        },
      },
      '/api/v1/auth/api-keys/{id}': {
        delete: {
          tags: ['Account Management'],
          summary: 'Revoke an API key',
          security: [{ BearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Key revoked' },
            '404': { description: 'Key not found' },
          },
        },
      },
      '/api/v1/tables': {
        get: {
          tags: ['Tables'],
          summary: 'List tables with filters',
          parameters: [
            { name: 'app', in: 'query', schema: { type: 'string' }, description: 'Filter by app (PPPoker, PokerBros, ClubGG, Suprema, UPoker)' },
            { name: 'stakes', in: 'query', schema: { type: 'string' }, description: 'Filter by stakes' },
            { name: 'modalidade', in: 'query', schema: { type: 'string' }, description: 'Filter by modality (NLH, PLO4, etc.)' },
            { name: 'min_rakeback', in: 'query', schema: { type: 'integer' }, description: 'Minimum rakeback percentage' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 50 }, description: 'Max results' },
            { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 }, description: 'Pagination offset' },
          ],
          responses: {
            '200': { description: 'List of tables', content: { 'application/json': { schema: { type: 'object', properties: { tables: { type: 'array', items: { '$ref': '#/components/schemas/Table' } }, total: { type: 'integer' }, limit: { type: 'integer' }, offset: { type: 'integer' } } } } } },
            '401': { description: 'Unauthorized' },
            '429': { description: 'Rate limited' },
          },
        },
      },
      '/api/v1/tables/best': {
        get: {
          tags: ['Tables'],
          summary: 'Top tables by fish score',
          parameters: [
            { name: 'app', in: 'query', schema: { type: 'string' }, description: 'Filter by app' },
            { name: 'modalidade', in: 'query', schema: { type: 'string' }, description: 'Filter by modality' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 }, description: 'Max results' },
          ],
          responses: {
            '200': { description: 'Best tables ranked by fish score' },
          },
        },
      },
      '/api/v1/tables/{id}': {
        get: {
          tags: ['Tables'],
          summary: 'Table details by club_id',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Table details', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Table' } } } },
            '404': { description: 'Table not found' },
          },
        },
      },
      '/api/v1/analytics/clubs': {
        get: {
          tags: ['Analytics'],
          summary: 'Stats per club',
          responses: {
            '200': { description: 'Club analytics' },
          },
        },
      },
      '/api/v1/analytics/apps': {
        get: {
          tags: ['Analytics'],
          summary: 'Stats per platform',
          responses: {
            '200': { description: 'App/platform analytics', content: { 'application/json': { schema: { type: 'array', items: { '$ref': '#/components/schemas/ClubAnalytics' } } } } },
          },
        },
      },
      '/api/v1/analytics/trends': {
        get: {
          tags: ['Analytics'],
          summary: 'Time-based trends',
          responses: {
            '200': { description: 'Trend data' },
          },
        },
      },
      '/api/v1/webhooks': {
        post: {
          tags: ['Webhooks'],
          summary: 'Register a webhook',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['url', 'events'],
                  properties: {
                    url: { type: 'string', format: 'uri' },
                    events: { type: 'array', items: { type: 'string', enum: config.webhooks.events } },
                    secret: { type: 'string', description: 'Optional. Auto-generated if omitted.' },
                  },
                },
              },
            },
          },
          responses: {
            '201': { description: 'Webhook registered', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Webhook' } } } },
          },
        },
        get: {
          tags: ['Webhooks'],
          summary: 'List webhooks',
          responses: {
            '200': { description: 'List of webhooks' },
          },
        },
      },
      '/api/v1/webhooks/{id}': {
        delete: {
          tags: ['Webhooks'],
          summary: 'Remove a webhook',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Webhook removed' },
            '404': { description: 'Webhook not found' },
          },
        },
      },
      '/api/v1/docs': {
        get: {
          tags: ['Documentation'],
          summary: 'OpenAPI JSON spec',
          security: [],
          responses: {
            '200': { description: 'OpenAPI specification' },
          },
        },
      },
    },
    tags: [
      { name: 'Account Management', description: 'Register, login, manage API keys' },
      { name: 'Tables', description: 'Query poker tables and clubs' },
      { name: 'Analytics', description: 'Club and platform analytics' },
      { name: 'Webhooks', description: 'Register and manage webhooks' },
      { name: 'Documentation', description: 'API documentation' },
    ],
  };
}

module.exports = { getOpenApiSpec };

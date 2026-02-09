# Table Selection API Documentation

Base URL: `http://localhost:3004/api/v1`

## Authentication

The API uses two authentication methods:

### 1. JWT (Account Management)

Used for: registering, logging in, managing API keys.

```bash
# Register
curl -X POST http://localhost:3004/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "dev@example.com", "password": "secret123", "name": "My App"}'

# Login
curl -X POST http://localhost:3004/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "dev@example.com", "password": "secret123"}'
```

The response includes a JWT `token`. Use it as `Authorization: Bearer <token>` for account endpoints.

### 2. API Key (Data Endpoints)

Used for: querying tables, analytics, webhooks.

Pass the API key via:
- Header: `x-api-key: ts_abc123...`
- Or: `Authorization: Bearer ts_abc123...`

```bash
# Generate an API key (requires JWT)
curl -X POST http://localhost:3004/api/v1/auth/api-keys \
  -H "Authorization: Bearer <jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{"name": "my-app", "scopes": ["tables:read", "analytics:read"]}'
```

---

## Rate Limiting

All data endpoints are rate limited per API key:

| Plan       | Requests/min |
|------------|-------------|
| Free       | 100         |
| Pro        | 1,000       |
| Enterprise | Unlimited   |

Rate limit info is returned in response headers:
- `X-RateLimit-Limit` — requests allowed per window
- `X-RateLimit-Remaining` — requests remaining
- `X-RateLimit-Reset` — Unix timestamp when window resets

When exceeded, the API returns `429 Too Many Requests` with a `Retry-After` header.

---

## Endpoints

### Account Management

#### POST /api/v1/auth/register

Create a developer account.

```bash
curl -X POST http://localhost:3004/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "dev@example.com", "password": "secret123", "name": "Developer"}'
```

Response:
```json
{
  "token": "eyJ...",
  "user": { "id": "uuid", "email": "dev@example.com", "name": "Developer", "plan": "free" }
}
```

#### POST /api/v1/auth/login

Login and get a JWT token.

```bash
curl -X POST http://localhost:3004/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "dev@example.com", "password": "secret123"}'
```

#### POST /api/v1/auth/api-keys

Generate a new API key. Requires JWT.

```bash
curl -X POST http://localhost:3004/api/v1/auth/api-keys \
  -H "Authorization: Bearer <jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{"name": "production", "scopes": ["tables:read"]}'
```

Response:
```json
{
  "id": "uuid",
  "key": "ts_abc123...",
  "name": "production",
  "scopes": ["tables:read"],
  "rate_limit": 100
}
```

#### GET /api/v1/auth/api-keys

List all API keys. Requires JWT.

```bash
curl http://localhost:3004/api/v1/auth/api-keys \
  -H "Authorization: Bearer <jwt-token>"
```

#### DELETE /api/v1/auth/api-keys/:id

Revoke an API key. Requires JWT.

```bash
curl -X DELETE http://localhost:3004/api/v1/auth/api-keys/<key-id> \
  -H "Authorization: Bearer <jwt-token>"
```

---

### Tables

#### GET /api/v1/tables

List poker tables/clubs with optional filters.

Query parameters:
- `app` — Filter by platform (PPPoker, PokerBros, ClubGG, Suprema, UPoker)
- `stakes` — Filter by stakes
- `modalidade` — Filter by modality (NLH, PLO4, PLO5, PLO6, OFC, MTT, HU)
- `min_rakeback` — Minimum rakeback percentage (integer)
- `limit` — Max results (default 50, max 200)
- `offset` — Pagination offset (default 0)

```bash
# All tables
curl http://localhost:3004/api/v1/tables \
  -H "x-api-key: ts_abc123..."

# Filter by app and modality
curl "http://localhost:3004/api/v1/tables?app=PPPoker&modalidade=PLO4&limit=10" \
  -H "x-api-key: ts_abc123..."

# High rakeback tables
curl "http://localhost:3004/api/v1/tables?min_rakeback=70" \
  -H "x-api-key: ts_abc123..."
```

#### GET /api/v1/tables/best

Top tables ranked by fish score. Higher score means softer games.

```bash
curl "http://localhost:3004/api/v1/tables/best?app=PPPoker&limit=5" \
  -H "x-api-key: ts_abc123..."
```

#### GET /api/v1/tables/:id

Get detailed info for a specific club by club_id.

```bash
curl http://localhost:3004/api/v1/tables/3323019 \
  -H "x-api-key: ts_abc123..."
```

Response:
```json
{
  "club_id": "3323019",
  "app": "PPPoker",
  "clube": "Majinbuu",
  "union": "388.0",
  "rakeback": "80%",
  "chip_value": "1 BRL",
  "traffic_stars": 5,
  "stakes": "All Stakes",
  "modalidades": "NLH, PLO4, PLO5, PLO6, OFC, MTT, HU",
  "nlh": true,
  "plo4": true,
  "fish_score": 95
}
```

---

### Analytics

#### GET /api/v1/analytics/clubs

Stats per club — fish score, modalities count, traffic.

```bash
curl http://localhost:3004/api/v1/analytics/clubs \
  -H "x-api-key: ts_abc123..."
```

#### GET /api/v1/analytics/apps

Stats per platform — total clubs, average traffic, average fish score.

```bash
curl http://localhost:3004/api/v1/analytics/apps \
  -H "x-api-key: ts_abc123..."
```

Response:
```json
{
  "apps": [
    {
      "app": "PPPoker",
      "total_clubs": 35,
      "avg_traffic": 4.2,
      "avg_fish_score": 78.5,
      "modalities": { "nlh": 35, "plo4": 30, "mtt": 25 }
    }
  ]
}
```

#### GET /api/v1/analytics/trends

Time-based trends — requests per day, top endpoints, error rates.

```bash
curl http://localhost:3004/api/v1/analytics/trends \
  -H "x-api-key: ts_abc123..."
```

---

### Webhooks

#### POST /api/v1/webhooks

Register a webhook to receive event notifications.

Available events:
- `table.new_fish` — New high-fish-score table detected
- `table.high_vpip` — Table with high VPIP players
- `alert.opportunity` — Profitable opportunity alert
- `system.update` — System updates and changes

```bash
curl -X POST http://localhost:3004/api/v1/webhooks \
  -H "x-api-key: ts_abc123..." \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://myapp.com/webhook",
    "events": ["table.new_fish", "alert.opportunity"]
  }'
```

Response:
```json
{
  "id": "uuid",
  "url": "https://myapp.com/webhook",
  "events": ["table.new_fish", "alert.opportunity"],
  "secret": "hex-string-for-hmac-verification",
  "active": true
}
```

Webhook payloads are signed with HMAC-SHA256. Verify using the `X-Webhook-Signature` header:

```javascript
const crypto = require('crypto');
const signature = crypto.createHmac('sha256', webhookSecret)
  .update(JSON.stringify(body))
  .digest('hex');
// Compare with X-Webhook-Signature header
```

#### GET /api/v1/webhooks

List all registered webhooks.

```bash
curl http://localhost:3004/api/v1/webhooks \
  -H "x-api-key: ts_abc123..."
```

#### DELETE /api/v1/webhooks/:id

Remove a webhook.

```bash
curl -X DELETE http://localhost:3004/api/v1/webhooks/<webhook-id> \
  -H "x-api-key: ts_abc123..."
```

---

### Health Check

#### GET /api/v1/health

Check API health status (no auth required).

```bash
curl http://localhost:3004/api/v1/health
```

---

### Documentation

#### GET /api/v1/docs

Returns the full OpenAPI 3.0 specification as JSON.

```bash
curl http://localhost:3004/api/v1/docs
```

---

## Error Codes

| Code | Meaning                    |
|------|----------------------------|
| 400  | Bad request / validation   |
| 401  | Authentication required    |
| 403  | Forbidden / key revoked    |
| 404  | Resource not found         |
| 409  | Conflict (duplicate)       |
| 429  | Rate limit exceeded        |
| 500  | Internal server error      |

All error responses follow the format:
```json
{
  "error": "Error type",
  "message": "Human-readable description"
}
```

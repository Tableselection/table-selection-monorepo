# Table Selection — Monorepo

5 versoes do Table Selection em Git worktrees.

## Versoes

| Versao | Branch | Publico | Preco |
|--------|--------|---------|-------|
| Light | `light` | Casual | Free + ads |
| Pro | `pro` | Jogador serio | R$49/mes |
| Enterprise | `enterprise` | Clubes/Times | Custom |
| API | `api` | Desenvolvedores | Usage-based |
| Mobile | `mobile` | Mobile-first | R$29/mes |

## Setup

```bash
git clone <repo-url>
cd table-selection-monorepo

# Criar worktrees
git worktree add ts-light light
git worktree add ts-pro pro
git worktree add ts-enterprise enterprise
git worktree add ts-api api
git worktree add ts-mobile mobile

# Instalar todas
npm run install:all

# Rodar uma versao especifica
npm run light      # porta 3001
npm run pro        # porta 3002
npm run enterprise # porta 3003
npm run api        # porta 3004
npm run mobile     # porta 3005
```

## Comparativo

| Feature | Light | Pro | Enterprise | API | Mobile |
|---------|-------|-----|------------|-----|--------|
| Mesas ao vivo | sim | sim | sim | sim | sim |
| Fish score | nao | sim | sim | sim | sim |
| Alertas | nao | sim | sim | Webhook | Push |
| Agentes IA | 0 | 3 | 8 | 0 | 2 |
| Master Orchestrator | nao | sim | sim | nao | sim |
| Dashboard Admin | nao | 3 abas | 5 abas | nao | nao |
| Multi-tenant | nao | nao | sim | sim | nao |
| API publica | nao | nao | sim | sim | nao |
| PWA/Mobile | nao | nao | nao | nao | sim |
| Push notifications | nao | Telegram | Telegram | Webhook | Push |
| White-label | nao | nao | sim | nao | nao |
| Team management | nao | nao | sim | nao | nao |

## Arquitetura

```
new/                          <- Raiz (main branch)
  shared/                     <- Modulos compartilhados
  data/                       <- Dados (jogos.csv, conhecimento.md)
  ts-light/                   <- Worktree: branch light (porta 3001)
  ts-pro/                     <- Worktree: branch pro (porta 3002)
  ts-enterprise/              <- Worktree: branch enterprise (porta 3003)
  ts-api/                     <- Worktree: branch api (porta 3004)
  ts-mobile/                  <- Worktree: branch mobile (porta 3005)
```

## Tech Stack

- **Backend:** Node.js 18+ / Express
- **Frontend:** React 18 + Vite (inline styles)
- **Database:** SQLite via sql.js
- **Auth:** JWT
- **AI:** Claude API (Anthropic) com Tool Use
- **Push:** Web Push API (Mobile), Telegram Bot API
- **Billing:** Stripe
- **Style:** Dark theme (#040810, #06d6a0, #0ea5e9), Outfit font

# Table Selection — Monorepo

## Projeto
Monorepo com 5 versões do Table Selection (plataforma de poker com IA) usando Git worktrees.

## Estrutura
- `shared/` — Código compartilhado (database, telegram, whatsapp, event-bus)
- `ts-light/` — Worktree branch:light — Versão Light (free, sem IA)
- `ts-pro/` — Worktree branch:pro — Versão Pro (3 agentes, R$49/mês)
- `ts-enterprise/` — Worktree branch:enterprise — Enterprise (8 agentes, multi-tenant)
- `ts-api/` — Worktree branch:api — API-only (REST, webhooks, rate limiting)
- `ts-mobile/` — Worktree branch:mobile — PWA mobile-first (push, offline)

## Regras de Código
- Node.js 18+ com Express
- Frontend: React + Vite (inline styles, SEM CSS externo)
- Banco: SQLite com better-sqlite3
- Auth: JWT
- Estilo visual: bg #040810, green #06d6a0, blue #0ea5e9, font Outfit
- Portas: Light=3001, Pro=3002, Enterprise=3003, API=3004, Mobile=3005
- NUNCA commitar .env ou node_modules
- SEMPRE testar com `node -c arquivo.js` após editar
- SEMPRE fazer build (`cd dashboard && npx vite build`) após editar frontend
- try/catch em TUDO — nenhum erro não tratado

## Comandos
- `npm run light` — Rodar versão Light
- `npm run pro` — Rodar versão Pro
- `npm run enterprise` — Rodar versão Enterprise
- `npm run api` — Rodar versão API
- `npm run mobile` — Rodar versão Mobile
- `npm run install:all` — Instalar deps de todas as versões
- `npm run test:all` — Health check de todas as versões
- `git worktree list` — Ver worktrees ativos

## Projeto Original
- Repo: https://github.com/Tableselection/agente-poker.git
- Pasta: C:\Users\claub\Desktop\agente-poker
- Pode copiar código do original como base

# DeskMind — Development Setup Guide

AI-Powered Support Ticket Intelligence SaaS built with Next.js 14, Prisma 5, and OpenAI.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Clone & Install](#2-clone--install)
3. [Environment Variables](#3-environment-variables)
4. [Database Setup](#4-database-setup)
5. [Running the Dev Server](#5-running-the-dev-server)
6. [Background Jobs (Inngest)](#6-background-jobs-inngest)
7. [Available Scripts](#7-available-scripts)
8. [Project Structure](#8-project-structure)
9. [Feature Flags & Graceful Degradation](#9-feature-flags--graceful-degradation)
10. [First Login & Seeding](#10-first-login--seeding)
11. [CI/CD Overview](#11-cicd-overview)
12. [Production Checklist](#12-production-checklist)

---

## 1. Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | ≥ 20.16 | Project uses Prisma 5 — Prisma 7 would require ≥ 20.19 |
| pnpm | ≥ 8 | `npm install -g pnpm` |
| Docker Desktop | Latest | For local PostgreSQL + pgvector |
| Git | Any | — |

Verify your setup:

```bash
node --version   # should print v20.16.x or higher
pnpm --version   # should print 8.x or higher
docker --version # should print Docker version ...
```

---

## 2. Clone & Install

```bash
git clone <repo-url>
cd DeskMind
pnpm install
```

Copy the environment template:

```bash
cp .env.example .env.local
```

Then fill in the variables described in the next section.

---

## 3. Environment Variables

All variables live in `.env.local` (never committed). See `.env.example` for the template.

The app is designed to run **with zero real API keys** — every external service has a graceful fallback. See [Feature Flags & Graceful Degradation](#9-feature-flags--graceful-degradation) for details.

### Variable Reference

| Variable | Required Locally | Where to Get It |
|----------|-----------------|-----------------|
| `DATABASE_URL` | **Yes** | Set automatically by docker-compose (see below) |
| `AUTH_SECRET` | **Yes** | Generate with `openssl rand -base64 32` |
| `AUTH_URL` | **Yes** | `http://localhost:3000` for local dev |
| `AUTH_GOOGLE_ID` | Optional | Google Cloud Console — OAuth 2.0 credentials |
| `AUTH_GOOGLE_SECRET` | Optional | Same as above |
| `RESEND_API_KEY` | Optional | resend.com → API Keys tab |
| `OPENAI_API_KEY` | Optional | platform.openai.com → API Keys |
| `GEMINI_API_KEY` | Optional | ai.google.dev → Get API key |
| `GEMINI_BASE_URL` | Optional | Defaults to Gemini OpenAI-compatible endpoint |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-2.5-flash` |
| `AI_PROVIDER` | Optional | `auto` (default), `openai`, `gemini`, or `mock` |
| `INNGEST_EVENT_KEY` | Optional | app.inngest.com → App Settings |
| `INNGEST_SIGNING_KEY` | Optional | app.inngest.com → App Settings |

### Minimum `.env.local` for local dev

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/deskmind"
AUTH_SECRET="<output of: openssl rand -base64 32>"
AUTH_URL="http://localhost:3000"

# Leave these as placeholder to use mock/fallback mode
AUTH_GOOGLE_ID=""
AUTH_GOOGLE_SECRET=""
RESEND_API_KEY="placeholder"
OPENAI_API_KEY="placeholder"
GEMINI_API_KEY="placeholder"
GEMINI_BASE_URL="https://generativelanguage.googleapis.com/v1beta/openai"
GEMINI_MODEL="gemini-2.5-flash"
AI_PROVIDER="auto"
INNGEST_EVENT_KEY="placeholder"
INNGEST_SIGNING_KEY="placeholder"
```

### Provider Setup Instructions

#### Google OAuth (optional — magic link login works without it)

1. Go to [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth 2.0 Client ID**
3. Application type: **Web application**
4. Add Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
5. Copy **Client ID** → `AUTH_GOOGLE_ID`
6. Copy **Client Secret** → `AUTH_GOOGLE_SECRET`

#### Resend (optional — magic link emails)

1. Sign up at [resend.com](https://resend.com)
2. Go to **API Keys** → **Create API Key**
3. Copy the key → `RESEND_API_KEY`

> Without a real key, magic link tokens are printed to the server console instead of being emailed.

#### OpenAI (optional)

1. Go to [platform.openai.com](https://platform.openai.com) → **API Keys**
2. Click **Create new secret key**
3. Copy the key → `OPENAI_API_KEY`

#### Gemini (optional, free-tier friendly)

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create an API key
3. Copy the key → `GEMINI_API_KEY`
4. Keep `GEMINI_BASE_URL` default unless you need a custom gateway
5. Optionally set `GEMINI_MODEL` (default: `gemini-2.5-flash`)

#### AI provider selection

`AI_PROVIDER` controls routing:

- `auto` (default): OpenAI key first, then Gemini key, else mock mode
- `openai`: force OpenAI when key is valid
- `gemini`: force Gemini when key is valid
- `mock`: force fallback mode

> Without a real OpenAI or Gemini key, classification is skipped and draft-reply returns a mock streamed response.
> Embeddings remain OpenAI-only in this version because the DB vector column is currently `vector(1536)`.

#### Inngest (optional — jobs run via local dev server)

1. Go to [app.inngest.com](https://app.inngest.com) → create an account and app
2. Navigate to **Settings** → copy **Event Key** → `INNGEST_EVENT_KEY`
3. Copy **Signing Key** → `INNGEST_SIGNING_KEY`

> Locally, you can run the Inngest Dev Server without an account (see Section 6).

---

## 4. Database Setup

The project uses PostgreSQL 16 with the `pgvector` extension, managed via Docker.

```bash
# Start the database container
docker-compose up -d

# Verify it's healthy (wait until Status shows "healthy")
docker ps

# Push the Prisma schema to the database
pnpm db:push

# (Optional) Open Prisma Studio — visual database editor
pnpm db:studio
```

The `pgvector` extension is enabled automatically via `prisma/init.sql` which runs on first container start.

The connection string used by docker-compose:

```
postgresql://postgres:password@localhost:5432/deskmind
```

This matches the default `DATABASE_URL` in `.env.example`.

---

## 5. Running the Dev Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

The app is fully functional with placeholder API keys — see [Feature Flags](#9-feature-flags--graceful-degradation).

---

## 6. Background Jobs (Inngest)

The app has three background jobs defined in `lib/jobs/`:

| Job | Trigger | Description |
|-----|---------|-------------|
| `auto-escalate` | Cron (hourly) | Escalates tickets open > 24h without reply |
| `weekly-digest` | Cron (Monday 9am) | Sends weekly summary email to org admins |
| `batch-embed` | Event: `ticket/created` | Generates OpenAI embeddings for new tickets |

### Running jobs locally

```bash
# Terminal 1 — Next.js app
pnpm dev

# Terminal 2 — Inngest Dev Server (no account needed)
npx inngest-cli@latest dev
```

Open [http://localhost:8288](http://localhost:8288) to see the Inngest visual UI.

From there you can:
- **Manually trigger** any job by clicking the function name → **Invoke**
- **View run history**, logs, and retry failed executions
- **Test event payloads** before deploying

No `INNGEST_EVENT_KEY` or `INNGEST_SIGNING_KEY` is needed when running the local dev server — it connects automatically to `http://localhost:3000/api/inngest`.

---

## 7. Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| Dev server | `pnpm dev` | Next.js with hot reload |
| Production build | `pnpm build` | Compile & optimize for production |
| Production server | `pnpm start` | Serve the production build |
| Lint | `pnpm lint` | ESLint check (Next.js rules) |
| Type check | `pnpm typecheck` | `tsc --noEmit` — no output files |
| Unit tests | `pnpm test` | Vitest (unit tests, runs once) |
| Watch tests | `pnpm test:watch` | Vitest interactive watch mode |
| E2E tests | `pnpm test:e2e` | Playwright (requires `pnpm dev` running) |
| Push schema | `pnpm db:push` | Sync Prisma schema → DB (no migration file) |
| Create migration | `pnpm db:migrate` | `prisma migrate dev` — creates a migration file |
| Prisma Studio | `pnpm db:studio` | Visual DB editor at localhost:5555 |

> **Note on Vitest config**: The config file is `vitest.config.mts` (`.mts` extension) due to a Vite 7.x ESM-only requirement. The `pnpm test` script already handles this.

---

## 8. Project Structure

```
DeskMind/
├── app/                        # Next.js 14 App Router
│   ├── (auth)/                 # Login page group
│   │   └── login/
│   ├── (dashboard)/            # Protected routes group
│   │   ├── dashboard/          # Stats overview
│   │   ├── tickets/            # List, [id] thread view, new
│   │   ├── knowledge-base/     # Articles
│   │   ├── analytics/          # Recharts dashboard
│   │   └── settings/           # Team (admin) + Billing
│   ├── api/                    # Route handlers
│   │   ├── auth/               # NextAuth v5 handlers
│   │   ├── tickets/            # CRUD + AI classify/draft-reply
│   │   ├── knowledge-base/     # Article CRUD + embeddings
│   │   ├── analytics/          # Weekly stats
│   │   └── inngest/            # Inngest serve() endpoint
│   ├── layout.tsx              # Root layout + providers
│   └── page.tsx                # Landing page
│
├── components/                 # Shared React components
│   └── ui/                     # shadcn/ui components
│
├── lib/                        # Server-side utilities
│   ├── ai/                     # OpenAI wrappers
│   │   ├── prompts.ts          # System prompts for classify/draft
│   │   ├── embeddings.ts       # text-embedding-3-small wrapper
│   │   └── rag.ts              # Vector similarity search
│   ├── jobs/                   # Inngest background jobs
│   │   ├── client.ts           # Inngest client singleton
│   │   ├── auto-escalate.ts
│   │   ├── weekly-digest.ts
│   │   └── batch-embed.ts
│   ├── auth.ts                 # NextAuth v5 config
│   ├── db.ts                   # Prisma singleton client
│   └── rbac.ts                 # Permission helpers
│
├── prisma/
│   ├── schema.prisma           # 5 models: Org, User, Ticket, KnowledgeArticle, Message
│   └── init.sql                # Enables pgvector extension on first DB start
│
├── tests/                      # Test files
│   ├── unit/                   # Vitest unit tests
│   └── e2e/                    # Playwright E2E tests
│
├── middleware.ts               # NextAuth middleware — protects /dashboard routes
├── docker-compose.yml          # PostgreSQL + pgvector
├── .env.example                # Environment variable template
└── .github/workflows/ci.yml   # GitHub Actions CI pipeline
```

---

## 9. Feature Flags & Graceful Degradation

The app detects placeholder API keys and degrades gracefully — **the full UI works with zero real keys**.

Detection pattern: if an API key starts with `"placeholder"` or is empty, the feature is skipped.

| Feature | With Real Key | Without / Placeholder |
|---------|--------------|----------------------|
| Ticket classification (OpenAI/Gemini) | Auto-assigns category, priority, sentiment | Ticket saves without AI fields |
| Draft reply (OpenAI/Gemini) | Streams AI-generated reply via SSE | Returns a mock streamed response |
| Knowledge base embeddings (OpenAI) | Generates vector embeddings | Skipped — RAG search returns empty |
| Magic link email (Resend) | Sends email with login link | Token printed to server console instead |
| Google OAuth | Google login button works | Button hidden from login page |
| Inngest jobs | Triggers via webhook | Runnable manually via Inngest Dev Server |

This means you can:
- Build and demo the full UI without spending any API credits
- Sign in via console-logged magic link tokens
- See mock AI responses in the ticket thread view

---

## 10. First Login & Seeding

### First login (magic link, no Resend key)

1. Start the DB and dev server: `docker-compose up -d && pnpm dev`
2. Navigate to [http://localhost:3000/login](http://localhost:3000/login)
3. Enter your email and click **Send magic link**
4. Check your **terminal** (the server console) — the magic link token will be logged there
5. Copy the URL from the logs and paste it into your browser

### First login (with real Resend key)

Same steps, but the magic link is sent to your email inbox instead of the console.

### Creating an organization

The first ticket you create auto-creates an organization linked to your user. Alternatively:

1. Open Prisma Studio: `pnpm db:studio`
2. Navigate to the **Organization** table
3. Click **Add record** and fill in `name` and `slug`
4. Then navigate to **User**, find your user, and set `organizationId` to the new org's ID

### Seeding example data

There is no seed script included. Use Prisma Studio (`pnpm db:studio`) to manually insert tickets, knowledge articles, and messages for testing.

---

## 11. CI/CD Overview

The pipeline is defined in `.github/workflows/ci.yml` and runs on push to `main`/`develop` and on pull requests to `main`.

### Pipeline stages

```
Lint ──┐
       ├──> Build ──> E2E Tests
Typecheck ──┘

Unit Tests (independent, runs in parallel)
```

| Stage | What it does |
|-------|-------------|
| **Lint** | `pnpm lint` — ESLint |
| **Type Check** | `pnpm tsc --noEmit` |
| **Unit Tests** | `pnpm vitest run` — unit tests |
| **Build** | `pnpm build` with placeholder env vars |
| **E2E Tests** | Playwright with a real Postgres service container |

### GitHub repository secrets to configure

Go to your repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:

| Secret Name | Value |
|-------------|-------|
| `AUTH_SECRET` | Any random string (e.g., output of `openssl rand -base64 32`) |
| `OPENAI_API_KEY` | `placeholder` (or a real key for E2E AI tests) |
| `GEMINI_API_KEY` | `placeholder` (or a real key for E2E AI tests) |
| `AI_PROVIDER` | `auto` |
| `RESEND_API_KEY` | `placeholder` (or a real key) |
| `INNGEST_EVENT_KEY` | `placeholder` |
| `INNGEST_SIGNING_KEY` | `placeholder` |

`DATABASE_URL` is hardcoded in the CI workflow for the Postgres service container — no secret needed.

---

## 12. Production Checklist

Before deploying to production:

- [ ] Generate a strong `AUTH_SECRET` (`openssl rand -base64 32`) — never reuse the dev value
- [ ] Set `AUTH_URL` to your production domain (e.g., `https://app.deskmind.io`)
- [ ] Use a managed PostgreSQL database with `pgvector` enabled:
  - [Neon](https://neon.tech) — serverless Postgres, pgvector available
  - [Supabase](https://supabase.com) — pgvector built in
  - [Railway](https://railway.app) — supports custom Docker images
- [ ] Set a real `OPENAI_API_KEY` or `GEMINI_API_KEY` for live AI features
- [ ] Optional: set `AI_PROVIDER` to pin a specific provider (`openai`, `gemini`, `mock`, `auto`)
- [ ] Set real Google OAuth credentials (`AUTH_GOOGLE_ID` + `AUTH_GOOGLE_SECRET`) with production redirect URI
- [ ] Set a real `RESEND_API_KEY` and verify your sending domain in Resend
- [ ] Set real `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY` from your Inngest production app
- [ ] Deploy Inngest functions: `npx inngest-cli@latest deploy` (or via Inngest's GitHub integration)
- [ ] Run database migrations in production: `prisma migrate deploy` (not `db:push`)
- [ ] Set `NODE_ENV=production` (automatic on most platforms)
- [ ] Review and restrict CORS / allowed origins in your hosting platform settings

# DeskMind Implementation Plan

## Overview
Full implementation of DeskMind — AI-Powered Support Ticket Intelligence SaaS.
All API keys will use placeholder env vars; PostgreSQL via Docker Compose locally.

---

## Setup Required (Before Code)
1. Install Docker Desktop (for local PostgreSQL + pgvector)
2. Create `.env.local` with placeholder keys (we'll generate a template)
3. API keys to add later: OpenAI, Google OAuth, Inngest, Resend (email)

---

## Phase 1: Foundation

### 1.1 Project Initialization
- Initialize Next.js 14 (App Router) in `/Users/janakshan/Projects/Personal/DeskMind`
- TypeScript strict mode, Tailwind CSS, ESLint, Prettier
- Install: `pnpm` as package manager
- Install shadcn/ui and initialize with "new-york" style

### 1.2 Docker + PostgreSQL
- `docker-compose.yml` with `pgvector/pgvector:pg16` image
- Exposes port 5432, sets POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD
- `pgvector` extension enabled via init script

### 1.3 Prisma Schema
All 5 models from spec:
- `Organization` — multi-tenant root
- `User` — with Role enum (SUPER_ADMIN, ADMIN, AGENT, VIEWER)
- `Ticket` — with TicketStatus + Priority enums, AI fields
- `KnowledgeArticle` — with `Unsupported("vector(1536)")` for pgvector
- `Message` — ticket thread messages

### 1.4 NextAuth.js v5 (Auth.js)
- Google OAuth provider (placeholder env vars)
- Resend email magic link provider
- Custom session with user role + organizationId
- Session stored in DB via Prisma adapter

### 1.5 RBAC Middleware
- `lib/rbac.ts` — permission helpers per role
- `middleware.ts` — protect `/dashboard/**` routes
- Role-based route guards (ADMIN-only routes)

### 1.6 GitHub Actions CI
- `.github/workflows/ci.yml`
- Jobs: lint → typecheck → unit tests → build → E2E (with postgres service)

---

## Phase 2: Core UI + Ticket System

### 2.1 Base Layout
- Root layout with sidebar navigation
- Sidebar: Dashboard, Tickets, Knowledge Base, Analytics, Settings
- User avatar + role badge in sidebar
- Mobile-responsive with sheet sidebar

### 2.2 Pages
- `/` — Marketing landing page (hero, features, CTA)
- `/login` — Google + magic link sign-in
- `/dashboard` — Stats cards: open tickets, avg resolution time, AI usage
- `/tickets` — Inbox with filters (priority, status, assignee) + pagination
- `/tickets/[id]` — Thread view, AI reply draft (streaming), similar tickets sidebar
- `/knowledge-base` — Article list + create/edit (ADMIN only)
- `/analytics` — Recharts: tickets over time, category breakdown, resolution time
- `/settings/team` — Invite members, assign roles (ADMIN only)
- `/settings/billing` — Placeholder Stripe UI

### 2.3 API Routes
- `POST /api/tickets` — Create + trigger AI classification
- `GET /api/tickets` — List with cursor pagination + filters
- `GET /api/tickets/[id]` — Single ticket with messages
- `PATCH /api/tickets/[id]` — Update status/assignee
- `POST /api/tickets/[id]/messages` — Add message to thread

---

## Phase 3: AI Integration

### 3.1 AI Classification (GPT-4o Structured Output)
- `POST /api/ai/classify`
- Input: ticket subject + body
- Output: `{ category, priority, sentiment, suggestedAssignee }`
- Uses OpenAI JSON mode
- Auto-triggered on ticket creation

### 3.2 AI Draft Reply (SSE Streaming)
- `POST /api/ai/draft-reply`
- Streams GPT-4o response via Server-Sent Events
- Client uses `EventSource` or `ReadableStream` to display streamed text
- `lib/ai/prompts.ts` — system prompts

### 3.3 RAG Pipeline
- `lib/ai/embeddings.ts` — OpenAI text-embedding-3-small
- `lib/ai/rag.ts` — pgvector similarity search → top 3 articles → context injection
- KnowledgeArticle saved → embedding generated → stored in pgvector column
- Draft reply uses RAG context when knowledge base has articles

---

## Phase 4: Background Jobs (Inngest)

### 4.1 Setup
- Install Inngest SDK
- `app/api/inngest/route.ts` — Inngest serve endpoint
- `lib/jobs/` — job definitions

### 4.2 Jobs
- **weekly-digest** — Triggered every Monday, emails team performance summary
- **batch-embed** — Triggered when new KnowledgeArticle saved, generates + stores embedding
- **auto-escalate** — Cron every hour, escalates OPEN tickets older than 24h to HIGH priority

---

## Phase 5: Analytics

### 5.1 Analytics API
- `GET /api/analytics/weekly` — Aggregated: tickets created/resolved per day, avg resolution time, category counts

### 5.2 Analytics Dashboard
- Area chart: tickets over time (7/30/90 days)
- Donut chart: category distribution
- Bar chart: avg resolution time by assignee
- Stats: total tickets, resolved rate, AI draft usage rate

---

## Phase 6: Testing

### 6.1 Vitest Unit Tests
- `tests/unit/rbac.test.ts` — Permission helpers
- `tests/unit/prompts.test.ts` — AI prompt construction
- `tests/unit/classify.test.ts` — Classification parsing

### 6.2 Playwright E2E Tests
- `tests/e2e/auth.spec.ts` — Login flow
- `tests/e2e/tickets.spec.ts` — Create, view, assign ticket
- `tests/e2e/rbac.spec.ts` — Role-based access gates

---

## Folder Structure (Final)
```
deskmind/
├── app/
│   ├── (auth)/login/
│   ├── (dashboard)/
│   │   ├── layout.tsx          # Sidebar layout
│   │   ├── page.tsx            # /dashboard
│   │   ├── tickets/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── knowledge-base/page.tsx
│   │   ├── analytics/page.tsx
│   │   └── settings/
│   │       ├── team/page.tsx
│   │       └── billing/page.tsx
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── tickets/route.ts
│   │   ├── tickets/[id]/route.ts
│   │   ├── ai/classify/route.ts
│   │   ├── ai/draft-reply/route.ts
│   │   ├── knowledge-base/route.ts
│   │   ├── analytics/weekly/route.ts
│   │   └── inngest/route.ts
│   ├── layout.tsx
│   └── page.tsx               # Marketing landing
├── components/
│   ├── ui/                    # shadcn components
│   ├── tickets/               # TicketCard, TicketFilters, ThreadView
│   ├── analytics/             # Chart components
│   └── layout/                # Sidebar, NavBar
├── lib/
│   ├── auth.ts
│   ├── db.ts
│   ├── rbac.ts
│   ├── ai/
│   │   ├── embeddings.ts
│   │   ├── rag.ts
│   │   └── prompts.ts
│   └── jobs/
│       ├── weekly-digest.ts
│       ├── batch-embed.ts
│       └── auto-escalate.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── tests/
│   ├── unit/
│   └── e2e/
├── docker-compose.yml
├── .env.local (template in .env.example)
└── .github/workflows/ci.yml
```

---

## Key Dependencies
```
Core: next@14, react, typescript, tailwindcss
UI: @shadcn/ui, recharts, lucide-react
DB: prisma, @prisma/client, pg
Auth: next-auth@beta, @auth/prisma-adapter
AI: openai, @langchain/openai, langchain
Jobs: inngest
Email: resend
Testing: vitest, @playwright/test, @testing-library/react
Dev: eslint, prettier, pnpm
```

---

## Environment Variables Template
```
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/deskmind"

# Auth
NEXTAUTH_SECRET=""  # generate with: openssl rand -base64 32
NEXTAUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Email (Resend)
RESEND_API_KEY=""

# AI
OPENAI_API_KEY=""

# Inngest
INNGEST_EVENT_KEY=""
INNGEST_SIGNING_KEY=""
```

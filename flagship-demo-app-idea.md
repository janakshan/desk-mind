# Flagship Demo App: AI Support Copilot SaaS

## Why This App Wins Freelance Clients

This is a **production-quality Next.js SaaS dashboard** that embeds AI into a real business workflow — matching the exact demand signals from the research:
- Upwork AI integration skills: **+178% YoY**
- Upwork AI chatbot development: **+71% YoY**
- Fiverr AI agent searches: **+18,347%**

It demonstrates every technical skill clients care about: auth, role-based access, background jobs, AI, testing, and CI — in one coherent product that tells a clear business story.

---

## The App: "DeskMind" — AI-Powered Support Ticket Intelligence

### What It Does (The Business Story)
A B2B SaaS tool for customer support teams. Agents paste/receive support tickets, and the AI automatically:
- Categorizes and prioritizes them
- Drafts suggested replies using RAG (your product knowledge base)
- Summarizes ticket threads
- Surfaces similar past tickets
- Generates weekly analytics reports (background job)

**Why this sells:** Every business has customer support. The ROI is immediate and quantifiable (less agent time, faster resolution). Clients instantly "get it."

---

## Full Technical Stack

### Frontend
- **Next.js 14** (App Router) — server components, streaming
- **TypeScript** — strict mode
- **Tailwind CSS** + **shadcn/ui** — clean, professional UI
- **Recharts** — analytics dashboard charts

### Backend / API
- **Next.js API Routes** (or Route Handlers)
- **Prisma ORM** + **PostgreSQL** — relational data
- **pgvector** extension — vector similarity search for RAG
- **Redis** (via Upstash) — queue, rate limiting, caching

### AI Integration
- **OpenAI API** (GPT-4o) — ticket classification + reply drafting
- **LangChain.js** — RAG pipeline orchestration
- **OpenAI Embeddings** — vectorize knowledge base articles

### Auth & Multi-Tenancy
- **NextAuth.js v5** (Auth.js) — Google + Email magic link
- **Role-based access control (RBAC):**
  - `SUPER_ADMIN` — platform owner
  - `ADMIN` — company admin (manages team + knowledge base)
  - `AGENT` — handles tickets
  - `VIEWER` — read-only analytics

### Background Jobs
- **Inngest** (or BullMQ + Redis) — job queue
- Jobs:
  1. **Weekly digest email** — summarizes team performance
  2. **Batch embedding job** — vectorize new knowledge base articles
  3. **Ticket auto-escalation** — escalates unresolved tickets after N hours

### Testing
- **Vitest** — unit tests for utilities + AI prompt logic
- **Playwright** — E2E tests (login flow, ticket CRUD, role access)
- **Testing Library** — component tests

### CI/CD
- **GitHub Actions** pipeline:
  - Lint (ESLint + Prettier)
  - Type check (tsc --noEmit)
  - Unit tests (Vitest)
  - E2E tests (Playwright)
  - Build check
  - Auto-deploy to Vercel on main

---

## App Pages & Features (What to Build)

### Public / Auth
- `/` — Marketing landing page (your portfolio piece)
- `/login` — Magic link + Google OAuth
- `/signup` — Invite-only or open registration

### Dashboard (Authenticated)
- `/dashboard` — Overview: open tickets, AI usage stats, resolution rate
- `/tickets` — Ticket inbox with filters (priority, status, assignee)
- `/tickets/[id]` — Single ticket view:
  - Thread display
  - AI suggested reply (streaming)
  - Similar tickets sidebar
  - Sentiment badge (positive/neutral/urgent)
  - Assign to agent
- `/knowledge-base` — Upload/manage articles (ADMIN only)
  - Articles get embedded into pgvector on save
- `/analytics` — Charts: tickets over time, avg resolution time, top categories
- `/settings/team` — Invite team members, assign roles (ADMIN only)
- `/settings/billing` — Placeholder (shows Stripe integration awareness)

### API Routes
- `POST /api/tickets` — Create ticket
- `GET /api/tickets` — List with filters + pagination
- `POST /api/ai/draft-reply` — Stream AI reply (Server-Sent Events)
- `POST /api/ai/classify` — Classify + prioritize ticket
- `POST /api/knowledge-base` — Save article + trigger embedding job
- `GET /api/analytics/weekly` — Aggregated stats
- `POST /api/jobs/weekly-digest` — Inngest endpoint

---

## Folder Structure (Show This in Your README)

```
deskmind/
├── app/
│   ├── (auth)/
│   │   └── login/
│   ├── (dashboard)/
│   │   ├── tickets/
│   │   ├── knowledge-base/
│   │   └── analytics/
│   └── api/
│       ├── tickets/
│       ├── ai/
│       └── jobs/
├── components/
│   ├── ui/           # shadcn components
│   ├── tickets/      # domain components
│   └── analytics/
├── lib/
│   ├── auth.ts       # NextAuth config
│   ├── db.ts         # Prisma client
│   ├── ai/
│   │   ├── embeddings.ts
│   │   ├── rag.ts
│   │   └── prompts.ts
│   ├── jobs/
│   │   ├── weekly-digest.ts
│   │   └── batch-embed.ts
│   └── rbac.ts       # Permission helpers
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── tests/
│   ├── unit/
│   └── e2e/
└── .github/
    └── workflows/
        └── ci.yml
```

---

## The 5 Key Database Models (Prisma Schema)

```prisma
model Organization {
  id        String   @id @default(cuid())
  name      String
  users     User[]
  tickets   Ticket[]
  articles  KnowledgeArticle[]
  createdAt DateTime @default(now())
}

model User {
  id             String       @id @default(cuid())
  email          String       @unique
  name           String?
  role           Role         @default(AGENT)
  organizationId String
  organization   Organization @relation(fields: [organizationId], references: [id])
  assignedTickets Ticket[]
}

enum Role { SUPER_ADMIN ADMIN AGENT VIEWER }

model Ticket {
  id             String        @id @default(cuid())
  subject        String
  body           String
  status         TicketStatus  @default(OPEN)
  priority       Priority      @default(MEDIUM)
  category       String?       // AI-assigned
  sentiment      String?       // AI-assigned
  aiDraftReply   String?
  organizationId String
  assignedToId   String?
  messages       Message[]
  createdAt      DateTime      @default(now())
  resolvedAt     DateTime?
}

enum TicketStatus { OPEN IN_PROGRESS RESOLVED CLOSED }
enum Priority     { LOW MEDIUM HIGH URGENT }

model KnowledgeArticle {
  id             String   @id @default(cuid())
  title          String
  content        String
  embedding      Float[]  // pgvector
  organizationId String
  createdAt      DateTime @default(now())
}

model Message {
  id        String   @id @default(cuid())
  body      String
  isAI      Boolean  @default(false)
  ticketId  String
  ticket    Ticket   @relation(fields: [ticketId], references: [id])
  createdAt DateTime @default(now())
}
```

---

## The AI Pipeline (Your Biggest Portfolio Signal)

### RAG for Reply Drafting
```
User opens ticket
    → Embed ticket body (OpenAI embeddings)
    → pgvector similarity search against KnowledgeArticle embeddings
    → Top 3 articles retrieved as context
    → GPT-4o prompt: "Given these knowledge base articles [context], 
       draft a helpful reply to this customer ticket [ticket body]"
    → Stream response to UI via SSE
```

### Auto-Classification
```
New ticket arrives
    → GPT-4o with structured output (JSON mode):
      { category, priority, sentiment, suggestedAssignee }
    → Update ticket record
    → Trigger notification if URGENT
```

---

## GitHub Actions CI (`.github/workflows/ci.yml` outline)

```yaml
name: CI
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - Checkout
      - Setup Node 20
      - Install deps (pnpm)
      - Lint: pnpm lint
      - Type check: pnpm typecheck  
      - Unit tests: pnpm test
      - Build: pnpm build
  
  e2e:
    runs-on: ubuntu-latest
    needs: check
    services:
      postgres: (docker)
    steps:
      - Playwright tests against local server
```

---

## What to Put in Your README (Portfolio Case Study)

Structure it as: **Problem → Solution → Architecture → Results**

```
## DeskMind: AI Support Ticket Intelligence

**Problem:** Support teams waste 40% of their time writing repetitive 
replies and triaging tickets manually.

**Solution:** SaaS dashboard with RAG-powered reply drafting, 
auto-classification, and team analytics.

**Stack:** Next.js 14, TypeScript, PostgreSQL + pgvector, OpenAI, 
Inngest, Playwright, GitHub Actions

**Key Technical Decisions:**
- pgvector over Pinecone: keeps data in one DB, simpler ops
- Streaming replies via SSE: instant perceived performance
- Inngest over raw BullMQ: zero-infra job queue, great DX

**Measurable outcomes to mention:**
- AI draft replies reduce avg reply-writing time by ~60%
- Auto-classification eliminates manual triage step
- Background digest job runs weekly with zero manual trigger
```

---

## Build Order (4-Week Plan)

### Week 1: Foundation
- [ ] Next.js project setup, TypeScript, Tailwind, shadcn/ui
- [ ] Prisma schema + PostgreSQL + pgvector setup
- [ ] NextAuth.js with Google + magic link
- [ ] RBAC middleware (protect routes by role)
- [ ] GitHub repo with branch protection + CI skeleton

### Week 2: Core Features
- [ ] Ticket CRUD (create, list, filter, view)
- [ ] AI classify endpoint (GPT-4o structured output)
- [ ] AI draft reply with streaming SSE
- [ ] Knowledge base CRUD (admin only)

### Week 3: AI + Background Jobs
- [ ] Embedding pipeline (save article → embed → store in pgvector)
- [ ] RAG retrieval (similarity search → context → AI reply)
- [ ] Inngest: weekly digest job
- [ ] Inngest: batch embedding job
- [ ] Inngest: auto-escalation job

### Week 4: Polish + Tests + Deploy
- [ ] Analytics dashboard with charts
- [ ] Vitest unit tests (AI prompt logic, RBAC helpers)
- [ ] Playwright E2E tests (login, ticket creation, role gates)
- [ ] Full GitHub Actions CI pipeline
- [ ] Deploy to Vercel + Railway (PostgreSQL)
- [ ] Write README case study

---

## Why This Beats Generic Todo/Blog Portfolio Apps

| Generic App | DeskMind |
|---|---|
| Todo list with auth | Multi-tenant SaaS with RBAC |
| Static blog | AI-streaming RAG pipeline |
| Basic CRUD | Background job queue + scheduled tasks |
| No tests | Vitest + Playwright + CI |
| "I built this" | "This solves a $X business problem" |

**Upwork proposal hook you unlock:**
> "I built a production SaaS with AI-powered RAG search, role-based 
> access, and a background job queue — deployed with full CI/CD. 
> Here's the live demo: [link]"

This single sentence answers every senior client's unspoken questions:
Can they build AI features? ✅  
Do they understand multi-user SaaS? ✅  
Do they write tests and use CI? ✅  
Can they ship to production? ✅

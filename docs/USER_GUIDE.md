# DeskMind — User Guide

## Table of Contents

1. [Introduction](#1-introduction)
2. [Getting Started](#2-getting-started)
3. [Roles & Permissions](#3-roles--permissions)
4. [Dashboard Overview](#4-dashboard-overview)
5. [Tickets Module](#5-tickets-module)
6. [AI Features](#6-ai-features)
7. [Knowledge Base](#7-knowledge-base)
8. [Analytics](#8-analytics)
9. [Team Management](#9-team-management)
10. [Billing](#10-billing)
11. [Background Automation](#11-background-automation)
12. [FAQ & Troubleshooting](#12-faq--troubleshooting)

---

## 1. Introduction

**DeskMind** is an AI-powered support ticket intelligence platform designed for customer support teams. It combines a full-featured help desk with GPT-4o AI that automatically classifies incoming tickets, drafts context-aware replies, and surfaces similar past cases — so your team spends less time on repetitive work and more time actually helping customers.

### Who is DeskMind for?

| Role | Use Case |
|------|----------|
| **Support Agents** | Handle tickets efficiently with AI-drafted replies and auto-classification |
| **Team Admins** | Manage team members, set roles, monitor performance via analytics |
| **Support Managers** | Track KPIs, view weekly digest emails, configure automation |
| **Stakeholders / Viewers** | Read-only access to tickets and analytics for visibility |

### Core value

- **Save time**: AI classifies and drafts replies so agents only need to review and send
- **Stay consistent**: Knowledge base articles power every AI suggestion, keeping responses on-brand
- **No ticket left behind**: Auto-escalation and weekly digest emails keep stale tickets from slipping through

---

## 2. Getting Started

### Signing In

DeskMind supports two sign-in methods:

#### Google OAuth
1. Navigate to `https://your-domain.com/login`
2. Click **Continue with Google**
3. Authorize DeskMind in the Google consent screen
4. You will be redirected to your dashboard

#### Magic Link (Email)
1. Navigate to `/login`
2. Enter your work email address in the "Email" field
3. Click **Send magic link**
4. Check your inbox for an email from `noreply@deskmind.app`
5. Click the link in the email — you're signed in instantly, no password needed

> **Note**: Magic links expire after 10 minutes. If yours has expired, request a new one.

### First-Time Setup (Admins)

When your organization is first set up by a Super Admin:

1. **Invite team members** from `/settings/team` → click **Invite Member**
2. **Add knowledge base articles** at `/knowledge-base` — these fuel the AI draft feature
3. **Create your first ticket** at `/tickets/new` to verify the AI classification pipeline

### Accessing Your Workspace

All authenticated users land on `/dashboard` after sign-in. The sidebar provides navigation to all major sections.

---

## 3. Roles & Permissions

DeskMind uses role-based access control (RBAC) with four levels:

| Permission | SUPER_ADMIN | ADMIN | AGENT | VIEWER |
|------------|:-----------:|:-----:|:-----:|:------:|
| Create tickets | ✅ | ✅ | ✅ | ❌ |
| Read tickets | ✅ | ✅ | ✅ | ✅ |
| Update tickets | ✅ | ✅ | ✅ | ❌ |
| Delete tickets | ✅ | ✅ | ❌ | ❌ |
| Assign tickets | ✅ | ✅ | ❌ | ❌ |
| Create knowledge articles | ✅ | ✅ | ❌ | ❌ |
| Read knowledge articles | ✅ | ✅ | ✅ | ✅ |
| Update knowledge articles | ✅ | ✅ | ❌ | ❌ |
| Delete knowledge articles | ✅ | ✅ | ❌ | ❌ |
| View analytics | ✅ | ✅ | ❌ | ❌ |
| Manage team settings | ✅ | ✅ | ❌ | ❌ |
| Manage billing | ✅ | ✅ | ❌ | ❌ |

### Role Descriptions

- **SUPER_ADMIN**: Full platform control. Can manage all settings, billing, and users across the organization. Typically the account owner.
- **ADMIN**: Can manage team members, knowledge base, and all tickets. Cannot modify billing.
- **AGENT**: Day-to-day support work. Creates and resolves tickets, uses AI draft feature.
- **VIEWER**: Read-only access. Useful for managers or stakeholders who need visibility without making changes.

### Changing Roles

Only ADMINs and SUPER_ADMINs can change roles. Go to **Settings → Team**, find the member, and use the role dropdown.

---

## 4. Dashboard Overview

The dashboard at `/dashboard` gives you an at-a-glance view of your support operation's health.

### Stats Cards

| Card | Description |
|------|-------------|
| **Total Tickets** | All tickets in your organization |
| **Open** | Tickets currently unresolved (OPEN or IN_PROGRESS) |
| **Resolved** | Tickets marked RESOLVED or CLOSED |
| **Avg. Resolution Time** | Mean time from ticket creation to resolution (in hours) |

### Quick Actions

- **New Ticket** — jump directly to the ticket creation form
- **Knowledge Base** — navigate to your article library
- **Analytics** — open the full analytics dashboard

### Interpreting the Numbers

- A rising "Open" count with a stagnant "Resolved" count signals your team may need capacity
- Increasing Avg. Resolution Time often indicates tickets are getting more complex — check if the AI knowledge base needs more articles

---

## 5. Tickets Module

### Viewing All Tickets (`/tickets`)

The ticket list shows all tickets in your organization with:

- **Subject** — click to open the ticket detail
- **Status badge** — OPEN (blue), IN_PROGRESS (yellow), RESOLVED (green), CLOSED (gray)
- **Priority badge** — LOW, MEDIUM, HIGH, URGENT
- **Category** — auto-assigned by AI (e.g., "Billing", "Technical", "General")
- **Assignee** — the team member responsible
- **Created** — relative timestamp

#### Filtering

Use the filter bar at the top of the list to narrow results:

| Filter | Options |
|--------|---------|
| **Status** | All, Open, In Progress, Resolved, Closed |
| **Priority** | All, Low, Medium, High, Urgent |
| **Assignee** | All, or a specific team member |

Results are paginated — use the **Previous** / **Next** controls at the bottom.

### Creating a Ticket (`/tickets/new`)

1. Navigate to `/tickets/new` or click **New Ticket** from the dashboard
2. Fill in:
   - **Subject** — a short, descriptive title
   - **Body** — the full description of the issue
3. Click **Create Ticket**

After creation, the AI classification pipeline automatically:
- Assigns a **category** (e.g., "Technical Issue")
- Sets or adjusts **priority** (LOW / MEDIUM / HIGH / URGENT)
- Detects **sentiment** (positive / neutral / negative / urgent)

> This happens asynchronously — refresh the ticket detail page after a few seconds to see the AI-assigned fields.

### Ticket Detail View (`/tickets/[id]`)

The ticket detail page has three sections:

#### Thread (Left / Main Column)
- Full conversation history between agents and the customer
- Reply box at the bottom — type your response and click **Send**
- **Draft with AI** button — generates a context-aware reply (see [AI Features](#6-ai-features))

#### Sidebar (Right Column)
- **Status** — change ticket status via dropdown (OPEN → IN_PROGRESS → RESOLVED → CLOSED)
- **Assignee** — assign to any team member
- **Category** — auto-filled by AI, shown read-only
- **Sentiment** — emotional tone detected by AI
- **Similar Tickets** — top 3 tickets from your organization with similar content, linked for easy reference

### Ticket Status Workflow

```
OPEN → IN_PROGRESS → RESOLVED → CLOSED
              ↑                      |
              └──────────────────────┘ (re-open)
```

| Status | Meaning |
|--------|---------|
| **OPEN** | Newly created, awaiting first response |
| **IN_PROGRESS** | Agent is actively working on it |
| **RESOLVED** | Solution provided, waiting for confirmation |
| **CLOSED** | Ticket fully complete, no further action needed |

> **Tip**: Moving a ticket to RESOLVED records a `resolvedAt` timestamp used in Avg. Resolution Time analytics.

---

## 6. AI Features

DeskMind's AI capabilities are powered by GPT-4o (classification / drafting) and `text-embedding-3-small` (semantic search).

> **Placeholder mode**: If no API key is configured, AI features return sensible mock responses so the app remains functional during development.

### Auto-Classification

When a ticket is created, DeskMind calls the `/api/ai/classify` endpoint automatically. The AI analyzes the ticket body and returns:

- **Category** — the topic area (e.g., "Account & Billing", "Technical", "General Inquiry")
- **Priority** — urgency level based on language and keywords
- **Sentiment** — the customer's emotional tone

These fields populate automatically in the ticket sidebar.

### AI Draft Reply

From any ticket detail page:

1. Click **Draft with AI** in the reply section
2. The AI streams a response in real-time (you'll see text appear word-by-word)
3. The draft is pre-filled in the reply box
4. **Edit as needed**, then click **Send** to post it to the thread

#### How the AI builds the draft

The AI receives:
- The full ticket subject and body
- The last few messages in the thread for context
- Relevant knowledge base articles retrieved via semantic (vector) search

This means the quality of drafts improves directly as you add more knowledge base articles.

### Similar Tickets

In the ticket sidebar, the **Similar Tickets** section shows up to 3 other tickets from your organization with similar content. This is powered by vector cosine similarity on ticket body embeddings.

Use similar tickets to:
- See how a past agent resolved a comparable issue
- Avoid duplicating work on recurring problems
- Identify patterns in your support volume

> Similar tickets require at least a few tickets in your organization to be useful.

### Semantic Knowledge Base Search

When the AI drafts a reply, it automatically queries the knowledge base for articles relevant to the ticket topic. This retrieval-augmented generation (RAG) approach grounds the AI's response in your actual documentation.

---

## 7. Knowledge Base

The knowledge base at `/knowledge-base` is a library of articles that power the AI draft feature.

### Viewing Articles

All authenticated users can browse articles. Each article shows:
- **Title**
- **Category**
- **Content preview**
- **Created date**

### Adding an Article (ADMIN only)

1. Navigate to `/knowledge-base`
2. Click **New Article**
3. Fill in **Title**, **Category** (optional), and **Content**
4. Click **Create Article**

After creation, the system generates a vector embedding for the article so it can be retrieved semantically during AI drafting.

### Best Practices for Articles

| Do | Don't |
|----|-------|
| Write clear, specific articles for common issues | Write vague or generic articles |
| Include troubleshooting steps and exact error messages | Use internal jargon customers wouldn't recognize |
| Keep articles focused on one topic | Combine multiple unrelated topics in one article |
| Update articles when your product changes | Leave outdated information |

### How Articles Power AI Drafts

When an agent clicks **Draft with AI**, DeskMind:
1. Generates an embedding for the ticket body
2. Searches the knowledge base for the 3 most similar articles by vector cosine similarity
3. Injects those articles as context into the GPT-4o prompt
4. The AI drafts a reply grounded in your documentation

The more relevant articles you have, the better and more accurate the AI drafts will be.

---

## 8. Analytics

The analytics dashboard at `/analytics` provides three charts to track support operation performance.

### Ticket Volume (Area Chart)

Shows the number of tickets created per week over the past 8 weeks. Use this to:
- Spot seasonal spikes
- Correlate ticket volume with product releases or outages
- Measure the impact of self-service improvements

### Tickets by Category (Donut Chart)

Breaks down all tickets by AI-assigned category. Use this to:
- Identify the most common support topics
- Prioritize knowledge base article creation
- Detect product areas that generate the most friction

### Resolution Time Trend (Bar Chart)

Average time (in hours) to resolve tickets, week by week. Use this to:
- Track whether your team is getting faster over time
- Identify weeks with unusually slow resolution (training needs, staffing gaps)
- Set internal SLA benchmarks

### Accessing Analytics

Analytics are visible to **ADMIN** and **SUPER_ADMIN** roles only. Agents and Viewers cannot access this section.

---

## 9. Team Management

### Viewing Team Members (`/settings/team`)

The team settings page lists all members in your organization with:
- Avatar and name
- Email address
- Current role
- Join date

### Changing a Member's Role

1. Go to `/settings/team`
2. Find the member in the list
3. Use the role dropdown to select a new role: Super Admin, Admin, Agent, or Viewer
4. The change saves immediately — the member's permissions update on their next page load

> Only ADMINs and SUPER_ADMINs can change roles. You cannot downgrade your own role.

### Inviting a New Member

1. Go to `/settings/team`
2. Click **Invite Member** (top-right of the Members card)
3. In the dialog:
   - Enter the invitee's **email address**
   - Select their **role** (defaults to Agent)
4. Click **Send Invite**

The invitee receives a magic link email. When they click it, their account is created and they're added to your organization automatically.

> **Note**: Invite links expire after 24 hours. If the invitee doesn't receive the email, check spam folders or resend the invite.

---

## 10. Billing

The billing page at `/settings/billing` shows your current plan and usage.

### Plan Tiers

| Plan | Agents | Tickets/mo | AI Drafts/mo | Price |
|------|--------|-----------|--------------|-------|
| **Starter** | Up to 3 | 500 | 200 | $29/mo |
| **Growth** | Up to 10 | 5,000 | 2,000 | $99/mo |
| **Pro** | Unlimited | Unlimited | Unlimited | $299/mo |

### Upgrading or Downgrading

Click **Manage Subscription** on the billing page. You'll be redirected to the Stripe customer portal where you can:
- Switch plans
- Update payment method
- Download invoices
- Cancel subscription

### What Counts as an "AI Draft"

Each time an agent clicks **Draft with AI** and the system calls the OpenAI API, it counts as one AI draft. Drafts that use placeholder/mock mode (no API key) do not count.

---

## 11. Background Automation

DeskMind runs several background jobs via **Inngest** that operate automatically without agent intervention.

### Weekly Digest Email

**Frequency**: Every Monday at 9:00 AM UTC

**What it does**:
- Counts tickets created in the past 7 days
- Counts tickets resolved in the past 7 days
- Calculates average resolution time for the week
- Sends a summary email to all ADMIN and SUPER_ADMIN users in your organization

**Why it matters**: Keeps leadership informed without anyone needing to manually pull reports. If you don't receive the digest, check your spam folder or confirm your role is ADMIN or above.

### Auto-Escalation

**Frequency**: Runs daily

**What it does**:
- Finds all tickets with status **OPEN** or **IN_PROGRESS** that haven't been updated in more than **72 hours**
- Automatically escalates their priority to **URGENT**

**Why it matters**: Ensures no ticket silently goes stale. Agents can filter by URGENT priority to quickly find escalated tickets.

### Batch Embedding

**Trigger**: On-demand (can be triggered manually or on a schedule)

**What it does**:
- Finds all knowledge base articles without a vector embedding
- Generates embeddings for each article using OpenAI's `text-embedding-3-small`
- Stores the vectors in the PostgreSQL database via pgvector

**Why it matters**: Keeps the knowledge base fully indexed for semantic AI search. Run this after bulk-importing articles.

---

## 12. FAQ & Troubleshooting

### Authentication

**Q: I'm not receiving the magic link email.**
A: Check your spam/junk folder first. Magic links are sent from `noreply@deskmind.app`. If you're using a corporate email filter, ask your IT team to whitelist this address. Links expire after 10 minutes — request a new one if needed.

**Q: My Google sign-in isn't working.**
A: Ensure you're signing in with the email address associated with your DeskMind organization. If you see a "Not authorized" error, contact your ADMIN to confirm your email is invited.

### Tickets

**Q: Why doesn't my ticket show a category or sentiment?**
A: AI classification runs asynchronously after ticket creation. Wait a few seconds and refresh the page. If fields are still empty, the OpenAI API key may not be configured — contact your administrator.

**Q: I can't assign a ticket to someone.**
A: Assigning tickets requires ADMIN or SUPER_ADMIN role. If you're an AGENT and need to assign a ticket, ask your ADMIN to do it, or request a role upgrade.

**Q: The Similar Tickets section is empty.**
A: Similar tickets require vector embeddings. This feature activates once your organization has multiple tickets and a valid OpenAI API key is configured.

### AI Draft

**Q: The AI draft doesn't mention our product correctly.**
A: Add more knowledge base articles about your product. The AI grounds its responses in your articles — the more specific and accurate your articles, the better the drafts.

**Q: The draft streamed but the text was cut off.**
A: This can happen if the network connection drops during streaming. Click **Draft with AI** again to generate a fresh draft.

**Q: The draft took too long and timed out.**
A: OpenAI API response times can vary. Try again. If timeouts are frequent, contact your administrator — the server may need a higher API timeout configured.

### Knowledge Base

**Q: I added an article but it's not being used in AI drafts.**
A: New articles are embedded asynchronously. The embedding job may not have run yet. You can trigger a manual batch embed from the Inngest dashboard, or wait for the next scheduled run.

**Q: Can agents edit knowledge base articles?**
A: No. Article creation, editing, and deletion are restricted to ADMIN and SUPER_ADMIN roles. This keeps the knowledge base curated and consistent.

### Team & Access

**Q: I invited someone but they can't find the invite email.**
A: Invite links are sent via the magic link provider. Have them check spam. Invite links expire after 24 hours — if expired, go to `/settings/team` and resend the invite.

**Q: Can I have multiple organizations?**
A: Each DeskMind account belongs to one organization. Multi-org support is on the roadmap. For now, use separate accounts for separate organizations.

### Analytics

**Q: The analytics charts show no data.**
A: Analytics require tickets to exist in the system. Create a few test tickets to populate the charts. Also ensure you have ADMIN or SUPER_ADMIN role — Agents and Viewers cannot access analytics.

**Q: The weekly analytics email doesn't match the dashboard.**
A: The weekly email is sent Monday morning and covers the prior calendar week. The dashboard charts show rolling 8-week windows. The numbers will differ by definition.

---

*DeskMind — AI-Powered Support Intelligence*
*For technical support or feedback, contact your account administrator.*

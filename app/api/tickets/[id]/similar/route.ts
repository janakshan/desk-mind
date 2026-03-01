import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { generateEmbedding } from '@/lib/ai/embeddings'
import { getEmbeddingAvailability } from '@/lib/ai/provider'

type SimilarTicket = {
  id: string
  subject: string
  status: string
  priority: string
}

type CurrentTicket = {
  id: string
  subject: string
  body: string
  organizationId: string
  category: string | null
  priority: string
  status: string
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'this', 'that', 'from', 'have', 'your', 'you', 'our', 'are', 'was',
  'were', 'can', 'could', 'would', 'should', 'into', 'onto', 'about', 'then', 'than', 'please',
  'need', 'help', 'issue', 'ticket', 'support', 'not', 'but', 'all', 'any', 'has', 'had', 'its',
  'too', 'very', 'when', 'what', 'where', 'why', 'how', 'who', 'after', 'before', 'during',
])

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
}

function tokenSet(text: string): Set<string> {
  return new Set(tokenize(text))
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  const intersection = Array.from(a).reduce((count, token) => count + (b.has(token) ? 1 : 0), 0)
  const union = a.size + b.size - intersection
  return union === 0 ? 0 : intersection / union
}

function sameText(a: string | null, b: string | null): boolean {
  if (!a || !b) return false
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

async function lexicalSimilarTickets(
  ticket: CurrentTicket
): Promise<SimilarTicket[]> {
  const baseSubject = tokenSet(ticket.subject)
  const baseBody = tokenSet(ticket.body)

  const candidates = await db.ticket.findMany({
    where: {
      organizationId: ticket.organizationId,
      NOT: { id: ticket.id },
    },
    select: {
      id: true,
      subject: true,
      body: true,
      status: true,
      priority: true,
      category: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: 'desc' },
    take: 80,
  })

  const ranked = candidates
    .map((candidate) => {
      const subjectScore = jaccard(baseSubject, tokenSet(candidate.subject))
      const bodyScore = jaccard(baseBody, tokenSet(candidate.body))
      let score = subjectScore * 0.6 + bodyScore * 0.25

      if (sameText(ticket.category, candidate.category)) score += 0.2
      if (ticket.priority === candidate.priority) score += 0.1
      if (ticket.status === candidate.status) score += 0.05

      return { candidate, score }
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      return b.candidate.updatedAt.getTime() - a.candidate.updatedAt.getTime()
    })

  const hasPositiveScore = ranked.some((row) => row.score > 0)
  const chosen = (hasPositiveScore ? ranked.filter((row) => row.score > 0) : ranked).slice(0, 3)

  return chosen
    .map((row) => ({
      id: row.candidate.id,
      subject: row.candidate.subject,
      status: row.candidate.status,
      priority: row.candidate.priority,
    }))
}

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const ticket = await db.ticket.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      body: true,
      subject: true,
      organizationId: true,
      category: true,
      priority: true,
      status: true,
    },
  })

  if (!ticket) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  if (session.user.organizationId && ticket.organizationId !== session.user.organizationId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const availability = getEmbeddingAvailability()
  if (!availability.enabled) {
    const fallback = await lexicalSimilarTickets(ticket)
    return NextResponse.json({
      tickets: fallback,
      strategy: 'lexical',
      reason: availability.reason,
    })
  }

  try {
    // Check if ticket already has an embedding; generate + store if not
    const [row] = await db.$queryRawUnsafe<{ has_embedding: boolean }[]>(
      `SELECT embedding IS NOT NULL AS has_embedding FROM "Ticket" WHERE id = $1`,
      ticket.id
    )

    if (!row?.has_embedding) {
      const text = `${ticket.subject}\n\n${ticket.body}`
      const embedding = await generateEmbedding(text)
      const vectorStr = `[${embedding.join(',')}]`
      await db.$executeRawUnsafe(
        `UPDATE "Ticket" SET embedding = $1::vector WHERE id = $2`,
        vectorStr,
        ticket.id
      )
    }

    // Cosine similarity search against other tickets in the same org
    type SimilarRow = { id: string; subject: string; status: string; priority: string }
    const similar = await db.$queryRawUnsafe<SimilarRow[]>(
      `SELECT id, subject, status, priority
       FROM "Ticket"
       WHERE "organizationId" = $1
         AND id != $2
         AND embedding IS NOT NULL
       ORDER BY embedding <=> (
         SELECT embedding FROM "Ticket" WHERE id = $2
       )
       LIMIT 3`,
      ticket.organizationId,
      ticket.id
    )

    if (similar.length > 0) {
      return NextResponse.json({ tickets: similar, strategy: 'vector' })
    }

    const fallback = await lexicalSimilarTickets(ticket)
    return NextResponse.json({ tickets: fallback, strategy: 'lexical' })
  } catch (error) {
    console.error('Similar tickets error:', error)
    const fallback = await lexicalSimilarTickets(ticket)
    return NextResponse.json({
      tickets: fallback,
      strategy: 'lexical',
      reason: 'Embedding search failed. Used text similarity fallback.',
    })
  }
}

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const createSchema = z.object({
  subject: z.string().min(1).max(255),
  body: z.string().min(1),
})

export async function GET(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const priority = searchParams.get('priority')
  const cursor = searchParams.get('cursor')
  const limit = 20

  const tickets = await db.ticket.findMany({
    where: {
      ...(session.user.organizationId ? { organizationId: session.user.organizationId } : {}),
      ...(status ? { status: status as any } : {}),
      ...(priority ? { priority: priority as any } : {}),
    },
    include: {
      assignee: { select: { name: true, email: true, image: true } },
      createdBy: { select: { name: true, email: true } },
      _count: { select: { messages: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  })

  const hasMore = tickets.length > limit
  if (hasMore) tickets.pop()

  return NextResponse.json({
    tickets,
    nextCursor: hasMore ? tickets[tickets.length - 1]?.id : null,
  })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  // Get or create a default organization for the user
  let orgId = session.user.organizationId
  if (!orgId) {
    const org = await db.organization.create({
      data: {
        name: `${session.user.name ?? session.user.email}'s Org`,
        slug: `org-${session.user.id.slice(0, 8)}`,
      },
    })
    await db.user.update({
      where: { id: session.user.id },
      data: { organizationId: org.id, role: 'ADMIN' },
    })
    orgId = org.id
  }

  const ticket = await db.ticket.create({
    data: {
      subject: parsed.data.subject,
      body: parsed.data.body,
      organizationId: orgId,
      createdById: session.user.id,
    },
  })

  // Fire-and-forget AI classification
  fetch(`${process.env.AUTH_URL ?? 'http://localhost:3000'}/api/ai/classify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ticketId: ticket.id }),
  }).catch(() => {})

  return NextResponse.json(ticket, { status: 201 })
}

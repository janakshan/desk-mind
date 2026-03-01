import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const ticket = await db.ticket.findUnique({
    where: { id: params.id },
    include: {
      assignee: { select: { id: true, name: true, email: true, image: true } },
      createdBy: { select: { id: true, name: true, email: true, image: true } },
      messages: {
        include: {
          author: { select: { id: true, name: true, email: true, image: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  })

  if (!ticket) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(ticket)
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { status, assigneeId, priority } = body

  const ticket = await db.ticket.update({
    where: { id: params.id },
    data: {
      ...(status ? { status, ...(status === 'RESOLVED' ? { resolvedAt: new Date() } : {}) } : {}),
      ...(assigneeId !== undefined ? { assigneeId: assigneeId || null } : {}),
      ...(priority ? { priority } : {}),
    },
  })

  return NextResponse.json(ticket)
}

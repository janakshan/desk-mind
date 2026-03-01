import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const messageSchema = z.object({
  body: z.string().min(1),
  isAiDraft: z.boolean().optional().default(false),
})

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = messageSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const message = await db.message.create({
    data: {
      body: parsed.data.body,
      isAiDraft: parsed.data.isAiDraft,
      ticketId: params.id,
      authorId: session.user.id,
    },
    include: {
      author: { select: { id: true, name: true, email: true, image: true } },
    },
  })

  if (parsed.data.isAiDraft) {
    await db.ticket.update({
      where: { id: params.id },
      data: { aiDraftUsed: true },
    })
  }

  return NextResponse.json(message, { status: 201 })
}

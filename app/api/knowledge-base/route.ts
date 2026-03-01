import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { isAdmin } from '@/lib/rbac'
import { Role } from '@prisma/client'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const articleSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  category: z.string().optional(),
})

export async function GET(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const articles = await db.knowledgeArticle.findMany({
    where: { ...(session.user.organizationId ? { organizationId: session.user.organizationId } : {}) },
    select: { id: true, title: true, content: true, category: true, createdAt: true, updatedAt: true },
    orderBy: { updatedAt: 'desc' },
  })

  return NextResponse.json(articles)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isAdmin(session.user.role as Role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const parsed = articleSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  let orgId = session.user.organizationId
  if (!orgId) {
    const org = await db.organization.create({
      data: {
        name: `${session.user.name ?? session.user.email}'s Org`,
        slug: `org-${session.user.id.slice(0, 8)}`,
      },
    })
    await db.user.update({ where: { id: session.user.id }, data: { organizationId: org.id } })
    orgId = org.id
  }

  const article = await db.knowledgeArticle.create({
    data: {
      title: parsed.data.title,
      content: parsed.data.content,
      category: parsed.data.category,
      organizationId: orgId,
    },
  })

  // Trigger embedding generation in background
  fetch(`${process.env.AUTH_URL ?? 'http://localhost:3000'}/api/ai/embed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ articleId: article.id }),
  }).catch(() => {})

  return NextResponse.json(article, { status: 201 })
}

import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { generateEmbedding } from '@/lib/ai/embeddings'
import { getEmbeddingAvailability } from '@/lib/ai/provider'

export async function POST(req: Request) {
  const { articleId } = await req.json()
  if (!articleId) return NextResponse.json({ error: 'articleId required' }, { status: 400 })

  const article = await db.knowledgeArticle.findUnique({
    where: { id: articleId },
    select: { id: true, title: true, content: true },
  })
  if (!article) return NextResponse.json({ error: 'Article not found' }, { status: 404 })

  const availability = getEmbeddingAvailability()
  if (!availability.enabled) {
    return NextResponse.json({ skipped: true, reason: availability.reason })
  }

  try {
    const text = `${article.title}\n\n${article.content}`
    const embedding = await generateEmbedding(text)
    const vectorStr = `[${embedding.join(',')}]`

    await db.$executeRawUnsafe(
      `UPDATE "KnowledgeArticle" SET embedding = $1::vector WHERE id = $2`,
      vectorStr,
      articleId
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Embedding error:', error)
    return NextResponse.json({ error: 'Embedding failed' }, { status: 500 })
  }
}

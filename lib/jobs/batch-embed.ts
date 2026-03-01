import { inngest } from './client'
import { db } from '@/lib/db'
import { generateEmbedding } from '@/lib/ai/embeddings'
import { getEmbeddingAvailability } from '@/lib/ai/provider'

export const batchEmbed = inngest.createFunction(
  {
    id: 'batch-embed',
    name: 'Batch Generate Embeddings',
  },
  { event: 'knowledge/article.created' },
  async ({ event, step }) => {
    const { articleId } = event.data as { articleId: string }

    const article = await step.run('fetch-article', () =>
      db.knowledgeArticle.findUnique({
        where: { id: articleId },
        select: { id: true, title: true, content: true },
      })
    )

    if (!article) return { error: 'Article not found' }

    const availability = getEmbeddingAvailability()
    if (!availability.enabled) {
      return { skipped: true, reason: availability.reason }
    }

    await step.run('generate-embedding', async () => {
      const text = `${article.title}\n\n${article.content}`
      const embedding = await generateEmbedding(text)
      const vectorStr = `[${embedding.join(',')}]`

      await db.$executeRawUnsafe(
        `UPDATE "KnowledgeArticle" SET embedding = $1::vector WHERE id = $2`,
        vectorStr,
        articleId
      )
    })

    return { success: true, articleId }
  }
)

import { db } from '@/lib/db'
import { generateEmbedding } from './embeddings'

export async function findSimilarArticles(
  query: string,
  organizationId: string,
  limit = 3
): Promise<{ title: string; content: string }[]> {
  try {
    const embedding = await generateEmbedding(query)
    const vectorStr = `[${embedding.join(',')}]`

    // Raw query for pgvector similarity search with similarity threshold
    const articles = await db.$queryRawUnsafe<
      { title: string; content: string; distance: number }[]
    >(
      `SELECT title, content, embedding <=> $2::vector AS distance
       FROM "KnowledgeArticle"
       WHERE "organizationId" = $1
         AND embedding IS NOT NULL
         AND embedding <=> $2::vector < 0.4
       ORDER BY distance
       LIMIT $3`,
      organizationId,
      vectorStr,
      limit
    )

    return articles.map(({ title, content }) => ({ title, content }))
  } catch {
    return []
  }
}

export function formatRagContext(articles: { title: string; content: string }[]): string {
  if (articles.length === 0) return ''
  return articles
    .map((a, i) => `[Article ${i + 1}] ${a.title}\n${a.content}`)
    .join('\n\n---\n\n')
}

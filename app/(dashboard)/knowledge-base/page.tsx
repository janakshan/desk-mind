import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { isAdmin } from '@/lib/rbac'
import { Role } from '@prisma/client'
import { KnowledgeBaseClient } from '@/components/knowledge-base/knowledge-base-client'

export default async function KnowledgeBasePage() {
  const session = await auth()
  const orgId = session?.user.organizationId
  const userIsAdmin = isAdmin(session?.user.role as Role ?? Role.VIEWER)

  const articles = await db.knowledgeArticle.findMany({
    where: { ...(orgId ? { organizationId: orgId } : {}) },
    select: {
      id: true,
      title: true,
      category: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: 'desc' },
  })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Knowledge Base</h1>
        <p className="text-muted-foreground">{articles.length} articles</p>
      </div>
      <KnowledgeBaseClient articles={articles} isAdmin={userIsAdmin} />
    </div>
  )
}

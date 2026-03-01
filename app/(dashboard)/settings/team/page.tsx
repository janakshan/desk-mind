import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { isAdmin } from '@/lib/rbac'
import { Role } from '@prisma/client'
import { redirect } from 'next/navigation'
import { TeamSettings } from '@/components/settings/team-settings'

export default async function TeamSettingsPage() {
  const session = await auth()
  if (!isAdmin(session?.user.role as Role ?? Role.VIEWER)) {
    redirect('/dashboard')
  }

  const members = await db.user.findMany({
    where: { organizationId: session?.user.organizationId ?? undefined },
    select: { id: true, name: true, email: true, image: true, role: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Team Settings</h1>
        <p className="text-muted-foreground">Manage team members and roles</p>
      </div>
      <TeamSettings members={members} />
    </div>
  )
}

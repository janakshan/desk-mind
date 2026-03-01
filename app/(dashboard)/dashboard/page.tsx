import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Ticket, Clock, Brain, TrendingUp } from 'lucide-react'

export default async function DashboardPage() {
  const session = await auth()
  const orgId = session?.user.organizationId
  const displayName = session?.user.name?.trim() || session?.user.email

  const [openTickets, resolvedTickets, aiDraftUsed, totalTickets] = await Promise.all([
    db.ticket.count({
      where: { status: 'OPEN', ...(orgId ? { organizationId: orgId } : {}) },
    }),
    db.ticket.count({
      where: { status: 'RESOLVED', ...(orgId ? { organizationId: orgId } : {}) },
    }),
    db.ticket.count({
      where: { aiDraftUsed: true, ...(orgId ? { organizationId: orgId } : {}) },
    }),
    db.ticket.count({
      where: { ...(orgId ? { organizationId: orgId } : {}) },
    }),
  ])

  const resolutionRate = totalTickets > 0 ? Math.round((resolvedTickets / totalTickets) * 100) : 0
  const aiUsageRate = totalTickets > 0 ? Math.round((aiDraftUsed / totalTickets) * 100) : 0

  const stats = [
    { title: 'Open Tickets', value: openTickets, icon: Ticket, description: 'Awaiting response' },
    { title: 'Resolution Rate', value: `${resolutionRate}%`, icon: TrendingUp, description: 'Resolved this month' },
    { title: 'AI Draft Usage', value: `${aiUsageRate}%`, icon: Brain, description: 'Replies with AI assist' },
    { title: 'Total Tickets', value: totalTickets, icon: Clock, description: 'All time' },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {displayName}
          {session?.user.email && session.user.email !== displayName ? ` (${session.user.email})` : ''}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">No recent activity to display.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <a href="/tickets" className="block text-sm text-primary hover:underline">&#8594; View all tickets</a>
            <a href="/tickets?status=OPEN" className="block text-sm text-primary hover:underline">&#8594; View open tickets</a>
            <a href="/knowledge-base" className="block text-sm text-primary hover:underline">&#8594; Browse knowledge base</a>
            <a href="/analytics" className="block text-sm text-primary hover:underline">&#8594; View analytics</a>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

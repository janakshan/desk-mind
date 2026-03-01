import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { subDays, format, eachDayOfInterval } from 'date-fns'

export async function GET(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const days = parseInt(searchParams.get('days') ?? '30')
  const orgId = session.user.organizationId
  const since = subDays(new Date(), days)

  const [allTickets, resolvedTickets, aiUsedTickets] = await Promise.all([
    db.ticket.findMany({
      where: {
        ...(orgId ? { organizationId: orgId } : {}),
        createdAt: { gte: since },
      },
      select: { createdAt: true, resolvedAt: true, category: true, assigneeId: true, status: true },
    }),
    db.ticket.count({
      where: { ...(orgId ? { organizationId: orgId } : {}), status: 'RESOLVED' },
    }),
    db.ticket.count({
      where: { ...(orgId ? { organizationId: orgId } : {}), aiDraftUsed: true },
    }),
  ])

  const totalTickets = await db.ticket.count({
    where: { ...(orgId ? { organizationId: orgId } : {}) },
  })

  // Tickets over time
  const dateRange = eachDayOfInterval({ start: since, end: new Date() })
  const ticketsOverTime = dateRange.map((date) => {
    const dateStr = format(date, 'MMM d')
    const created = allTickets.filter(
      (t) => format(t.createdAt, 'MMM d') === dateStr
    ).length
    const resolved = allTickets.filter(
      (t) => t.resolvedAt && format(t.resolvedAt, 'MMM d') === dateStr
    ).length
    return { date: dateStr, created, resolved }
  })

  // Category breakdown
  const categoryMap: Record<string, number> = {}
  allTickets.forEach((t) => {
    const cat = t.category ?? 'Uncategorized'
    categoryMap[cat] = (categoryMap[cat] ?? 0) + 1
  })
  const categoryBreakdown = Object.entries(categoryMap).map(([name, value]) => ({ name, value }))

  // Avg resolution time by assignee (simplified)
  const assigneeMap: Record<string, { total: number; count: number }> = {}
  allTickets.forEach((t) => {
    if (t.resolvedAt && t.assigneeId) {
      const hours = (t.resolvedAt.getTime() - t.createdAt.getTime()) / (1000 * 60 * 60)
      if (!assigneeMap[t.assigneeId]) assigneeMap[t.assigneeId] = { total: 0, count: 0 }
      assigneeMap[t.assigneeId].total += hours
      assigneeMap[t.assigneeId].count += 1
    }
  })

  const assigneeIds = Object.keys(assigneeMap)
  const assigneeUsers = await db.user.findMany({
    where: { id: { in: assigneeIds } },
    select: { id: true, name: true, email: true },
  })

  const resolutionByAssignee = assigneeUsers.map((u) => ({
    name: u.name ?? u.email.split('@')[0],
    avgHours: Math.round(assigneeMap[u.id].total / assigneeMap[u.id].count),
  }))

  return NextResponse.json({
    ticketsOverTime,
    categoryBreakdown,
    resolutionByAssignee,
    stats: {
      totalTickets,
      resolvedRate: totalTickets > 0 ? Math.round((resolvedTickets / totalTickets) * 100) : 0,
      aiUsageRate: totalTickets > 0 ? Math.round((aiUsedTickets / totalTickets) * 100) : 0,
    },
  })
}

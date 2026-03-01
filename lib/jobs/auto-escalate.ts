import { inngest } from './client'
import { db } from '@/lib/db'
import { subHours } from 'date-fns'

export const autoEscalate = inngest.createFunction(
  {
    id: 'auto-escalate',
    name: 'Auto-Escalate Stale Tickets',
  },
  { cron: 'TZ=UTC 0 * * * *' }, // Every hour
  async ({ step }) => {
    const threshold = subHours(new Date(), 24)

    const staleTickets = await step.run('find-stale-tickets', () =>
      db.ticket.findMany({
        where: {
          status: 'OPEN',
          priority: { not: 'URGENT' },
          createdAt: { lte: threshold },
        },
        select: { id: true, priority: true },
      })
    )

    if (staleTickets.length === 0) return { escalated: 0 }

    await step.run('escalate-tickets', () =>
      db.ticket.updateMany({
        where: {
          id: { in: staleTickets.map((t) => t.id) },
        },
        data: { priority: 'HIGH' },
      })
    )

    return { escalated: staleTickets.length }
  }
)

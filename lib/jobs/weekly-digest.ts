import { inngest } from './client'
import { db } from '@/lib/db'
import { Resend } from 'resend'
import { subDays, format } from 'date-fns'

const resend = new Resend(process.env.RESEND_API_KEY)

export const weeklyDigest = inngest.createFunction(
  {
    id: 'weekly-digest',
    name: 'Weekly Performance Digest',
  },
  { cron: 'TZ=UTC 0 9 * * MON' }, // Every Monday at 9am UTC
  async ({ step }) => {
    const organizations = await step.run('fetch-orgs', () =>
      db.organization.findMany({
        include: {
          users: {
            where: { role: { in: ['SUPER_ADMIN', 'ADMIN'] } },
            select: { email: true, name: true },
          },
        },
      })
    )

    for (const org of organizations) {
      await step.run(`digest-${org.id}`, async () => {
        const since = subDays(new Date(), 7)
        const [created, resolved, aiUsed] = await Promise.all([
          db.ticket.count({
            where: { organizationId: org.id, createdAt: { gte: since } },
          }),
          db.ticket.count({
            where: { organizationId: org.id, status: 'RESOLVED', updatedAt: { gte: since } },
          }),
          db.ticket.count({
            where: { organizationId: org.id, aiDraftUsed: true, updatedAt: { gte: since } },
          }),
        ])

        const adminEmails = org.users.map((u) => u.email)
        if (adminEmails.length === 0) return

        if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY.startsWith('placeholder')) {
          console.log(`[DeskMind] Weekly digest for ${org.name}: ${created} created, ${resolved} resolved`)
          return
        }

        await resend.emails.send({
          from: 'DeskMind <noreply@deskmind.app>',
          to: adminEmails,
          subject: `DeskMind Weekly Digest — ${format(new Date(), 'MMM d, yyyy')}`,
          html: `
            <h2>Weekly Support Digest — ${org.name}</h2>
            <p>Here's your team's performance for the past 7 days:</p>
            <ul>
              <li><strong>Tickets Created:</strong> ${created}</li>
              <li><strong>Tickets Resolved:</strong> ${resolved}</li>
              <li><strong>AI Draft Used:</strong> ${aiUsed} times</li>
            </ul>
            <p>Keep up the great work!</p>
            <p><a href="${process.env.AUTH_URL ?? 'http://localhost:3000'}/analytics">View full analytics →</a></p>
          `,
        })
      })
    }
  }
)

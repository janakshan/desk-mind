import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import { ThreadView } from '@/components/tickets/thread-view'
import { TicketSidebar } from '@/components/tickets/ticket-sidebar'
import { SimilarTickets } from '@/components/tickets/similar-tickets'
import { formatDistanceToNow } from 'date-fns'

const statusColors: Record<string, string> = {
  OPEN: 'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-700',
  RESOLVED: 'bg-green-100 text-green-700',
  CLOSED: 'bg-gray-100 text-gray-700',
}

const priorityColors: Record<string, string> = {
  LOW: 'bg-gray-100 text-gray-700',
  MEDIUM: 'bg-blue-100 text-blue-700',
  HIGH: 'bg-orange-100 text-orange-700',
  URGENT: 'bg-red-100 text-red-700',
}

export default async function TicketPage({ params }: { params: { id: string } }) {
  const session = await auth()
  const ticket = await db.ticket.findUnique({
    where: { id: params.id },
    include: {
      assignee: { select: { id: true, name: true, email: true, image: true } },
      createdBy: { select: { id: true, name: true, email: true, image: true } },
      messages: {
        include: {
          author: { select: { id: true, name: true, email: true, image: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
      organization: { select: { id: true, name: true } },
    },
  })

  if (!ticket) notFound()

  const orgUsers = await db.user.findMany({
    where: { organizationId: ticket.organizationId },
    select: { id: true, name: true, email: true },
  })
  const creatorName = ticket.createdBy.name?.trim() || ticket.createdBy.email

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-start gap-3 mb-2">
          <h1 className="text-2xl font-bold flex-1">{ticket.subject}</h1>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[ticket.status]}`}>
            {ticket.status}
          </span>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${priorityColors[ticket.priority]}`}>
            {ticket.priority}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Created {formatDistanceToNow(ticket.createdAt, { addSuffix: true })} by {creatorName}
          {ticket.createdBy.email !== creatorName ? ` (${ticket.createdBy.email})` : ''}
          {ticket.category && ` \u00b7 ${ticket.category}`}
        </p>
      </div>

      <div className="flex gap-6">
        <div className="flex-1 min-w-0">
          <ThreadView ticket={ticket} currentUserId={session?.user.id ?? ''} />
        </div>
        <div className="w-72 shrink-0 space-y-4">
          <TicketSidebar ticket={ticket} orgUsers={orgUsers} />
          <SimilarTickets ticketId={params.id} />
        </div>
      </div>
    </div>
  )
}

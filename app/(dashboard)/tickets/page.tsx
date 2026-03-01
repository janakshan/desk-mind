import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { TicketFilters } from '@/components/tickets/ticket-filters'
import { TicketCard } from '@/components/tickets/ticket-card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { TicketStatus, Priority } from '@prisma/client'
import { Suspense } from 'react'

interface SearchParams {
  status?: string
  priority?: string
  page?: string
}

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const session = await auth()
  const orgId = session?.user.organizationId
  const page = parseInt(searchParams.page ?? '1')
  const limit = 20

  const where = {
    ...(orgId ? { organizationId: orgId } : {}),
    ...(searchParams.status ? { status: searchParams.status as TicketStatus } : {}),
    ...(searchParams.priority ? { priority: searchParams.priority as Priority } : {}),
  }

  const [tickets, total] = await Promise.all([
    db.ticket.findMany({
      where,
      include: {
        assignee: { select: { name: true, email: true, image: true } },
        createdBy: { select: { name: true, email: true } },
        _count: { select: { messages: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.ticket.count({ where }),
  ])

  const totalPages = Math.ceil(total / limit)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Tickets</h1>
          <p className="text-muted-foreground">{total} total tickets</p>
        </div>
        <Link href="/tickets/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Ticket
          </Button>
        </Link>
      </div>

      <Suspense fallback={<div className="h-10" />}>
        <TicketFilters />
      </Suspense>

      <div className="space-y-3 mt-4">
        {tickets.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No tickets found. Create your first ticket to get started.
          </div>
        ) : (
          tickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {page > 1 && (
            <Link href={`/tickets?page=${page - 1}`}>
              <Button variant="outline" size="sm">Previous</Button>
            </Link>
          )}
          <span className="text-sm text-muted-foreground self-center">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link href={`/tickets?page=${page + 1}`}>
              <Button variant="outline" size="sm">Next</Button>
            </Link>
          )}
        </div>
      )}
    </div>
  )
}

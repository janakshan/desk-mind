'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface SimilarTicket {
  id: string
  subject: string
  status: string
  priority: string
}

const statusVariant: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  OPEN: 'default',
  IN_PROGRESS: 'secondary',
  RESOLVED: 'outline',
  CLOSED: 'outline',
}

const priorityVariant: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  LOW: 'outline',
  MEDIUM: 'secondary',
  HIGH: 'default',
  URGENT: 'destructive',
}

export function SimilarTickets({ ticketId }: { ticketId: string }) {
  const [tickets, setTickets] = useState<SimilarTicket[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/tickets/${ticketId}/similar`, { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) return { tickets: [] }
        return r.json()
      })
      .then((data) => setTickets(Array.isArray(data?.tickets) ? data.tickets : []))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false))
  }, [ticketId])

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Similar Tickets</CardTitle>
      </CardHeader>
      <CardContent>
        {loading && (
          <p className="text-xs text-muted-foreground">Loading…</p>
        )}
        {!loading && tickets.length === 0 && (
          <p className="text-xs text-muted-foreground">No similar tickets found.</p>
        )}
        {!loading && tickets.length > 0 && (
          <ul className="space-y-2">
            {tickets.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/tickets/${t.id}`}
                  className="block rounded-md p-2 hover:bg-muted/50 transition-colors"
                >
                  <p className="text-xs font-medium line-clamp-2 mb-1">{t.subject}</p>
                  <div className="flex gap-1.5">
                    <Badge variant={statusVariant[t.status] ?? 'outline'} className="text-[10px] px-1.5 py-0">
                      {t.status.replace('_', ' ')}
                    </Badge>
                    <Badge variant={priorityVariant[t.priority] ?? 'outline'} className="text-[10px] px-1.5 py-0">
                      {t.priority}
                    </Badge>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

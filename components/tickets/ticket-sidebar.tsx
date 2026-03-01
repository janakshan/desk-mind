'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'

interface TicketSidebarProps {
  ticket: {
    id: string
    status: string
    priority: string
    category: string | null
    sentiment: string | null
    assignee: { id: string; name: string | null; email: string; image: string | null } | null
  }
  orgUsers: { id: string; name: string | null; email: string }[]
}

export function TicketSidebar({ ticket, orgUsers }: TicketSidebarProps) {
  const [status, setStatus] = useState(ticket.status)
  const [assigneeId, setAssigneeId] = useState(ticket.assignee?.id ?? 'UNASSIGNED')

  async function updateTicket(updates: Record<string, string>) {
    try {
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      if (!res.ok) throw new Error()
      toast.success('Ticket updated')
    } catch {
      toast.error('Failed to update ticket')
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">Status</label>
            <Select
              value={status}
              onValueChange={(v) => {
                setStatus(v)
                updateTicket({ status: v })
              }}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="OPEN">Open</SelectItem>
                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                <SelectItem value="RESOLVED">Resolved</SelectItem>
                <SelectItem value="CLOSED">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">Assignee</label>
            <Select
              value={assigneeId}
              onValueChange={(v) => {
                setAssigneeId(v)
                updateTicket({ assigneeId: v === 'UNASSIGNED' ? '' : v })
              }}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Unassigned" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="UNASSIGNED">Unassigned</SelectItem>
                {orgUsers.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.name ? `${u.name} (${u.email})` : u.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {ticket.category && (
            <div>
              <label className="text-xs text-muted-foreground">Category</label>
              <p className="text-sm mt-0.5">{ticket.category}</p>
            </div>
          )}

          {ticket.sentiment && (
            <div>
              <label className="text-xs text-muted-foreground">Sentiment</label>
              <p className="text-sm mt-0.5 capitalize">{ticket.sentiment}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

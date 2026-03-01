import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { formatDistanceToNow } from 'date-fns'
import { MessageSquare } from 'lucide-react'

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

interface TicketCardProps {
  ticket: {
    id: string
    subject: string
    status: string
    priority: string
    category: string | null
    createdAt: Date
    assignee: { name: string | null; email: string; image: string | null } | null
    _count: { messages: number }
  }
}

export function TicketCard({ ticket }: TicketCardProps) {
  return (
    <Link href={`/tickets/${ticket.id}`}>
      <Card className="hover:border-primary/50 transition-colors cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[ticket.status]}`}>
                  {ticket.status}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColors[ticket.priority]}`}>
                  {ticket.priority}
                </span>
                {ticket.category && (
                  <span className="text-xs text-muted-foreground">{ticket.category}</span>
                )}
              </div>
              <h3 className="font-medium truncate">{ticket.subject}</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {formatDistanceToNow(ticket.createdAt, { addSuffix: true })}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MessageSquare className="h-3 w-3" />
                {ticket._count.messages}
              </div>
              {ticket.assignee && (
                <Avatar className="h-6 w-6">
                  <AvatarImage src={ticket.assignee.image ?? undefined} />
                  <AvatarFallback className="text-xs">
                    {ticket.assignee.name?.[0] ?? ticket.assignee.email[0]}
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

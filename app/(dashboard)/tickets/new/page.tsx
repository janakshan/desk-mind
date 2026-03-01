import { NewTicketForm } from '@/components/tickets/new-ticket-form'

export default function NewTicketPage() {
  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">New Ticket</h1>
        <p className="text-muted-foreground">Submit a new support ticket</p>
      </div>
      <NewTicketForm />
    </div>
  )
}

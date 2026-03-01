'use client'

import { useRef, useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatDistanceToNow } from 'date-fns'
import { Bold, Brain, Italic, Link2, List, ListOrdered, Send } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { RichText } from '@/components/tickets/rich-text'

interface Message {
  id: string
  body: string
  isAiDraft: boolean
  createdAt: Date
  author: {
    id: string
    name: string | null
    email: string
    image: string | null
  }
}

interface ThreadViewProps {
  ticket: {
    id: string
    body: string
    createdBy: {
      id: string
      name: string | null
      email: string
      image: string | null
    }
    messages: Message[]
    createdAt: Date
  }
  currentUserId: string
}

function getUserIdentity(name: string | null, email: string) {
  const displayName = name?.trim() || email
  const secondaryEmail = email !== displayName ? email : null
  return { displayName, secondaryEmail }
}

export function ThreadView({ ticket, currentUserId }: ThreadViewProps) {
  const [messages, setMessages] = useState<Message[]>(ticket.messages)
  const [reply, setReply] = useState('')
  const [loading, setLoading] = useState(false)
  const [draftLoading, setDraftLoading] = useState(false)
  const [aiDraft, setAiDraft] = useState('')
  const replyRef = useRef<HTMLTextAreaElement | null>(null)
  const ticketAuthor = getUserIdentity(ticket.createdBy.name, ticket.createdBy.email)

  function updateReplyWithSelection(next: string, selectionStart: number, selectionEnd: number) {
    setReply(next)
    requestAnimationFrame(() => {
      const input = replyRef.current
      if (!input) return
      input.focus()
      input.setSelectionRange(selectionStart, selectionEnd)
    })
  }

  function wrapSelection(prefix: string, suffix = prefix, placeholder = 'text') {
    const input = replyRef.current
    if (!input) return

    const start = input.selectionStart ?? 0
    const end = input.selectionEnd ?? start
    const selected = reply.slice(start, end) || placeholder
    const next = `${reply.slice(0, start)}${prefix}${selected}${suffix}${reply.slice(end)}`
    const nextSelectionStart = start + prefix.length
    const nextSelectionEnd = nextSelectionStart + selected.length
    updateReplyWithSelection(next, nextSelectionStart, nextSelectionEnd)
  }

  function insertLink() {
    const input = replyRef.current
    if (!input) return

    const start = input.selectionStart ?? 0
    const end = input.selectionEnd ?? start
    const selected = reply.slice(start, end) || 'link text'
    const url = 'https://example.com'
    const markdown = `[${selected}](${url})`
    const next = `${reply.slice(0, start)}${markdown}${reply.slice(end)}`
    const urlStart = start + selected.length + 3
    const urlEnd = urlStart + url.length
    updateReplyWithSelection(next, urlStart, urlEnd)
  }

  function formatSelectionAsList(ordered: boolean) {
    const input = replyRef.current
    if (!input) return

    const start = input.selectionStart ?? 0
    const end = input.selectionEnd ?? start
    const selected = reply.slice(start, end) || 'List item'
    const lines = selected.split('\n')

    const formatted = lines
      .map((line, index) => {
        const trimmed = line.trim()
        if (ordered) return `${index + 1}. ${trimmed || 'List item'}`
        return `- ${trimmed || 'List item'}`
      })
      .join('\n')

    const next = `${reply.slice(0, start)}${formatted}${reply.slice(end)}`
    updateReplyWithSelection(next, start, start + formatted.length)
  }

  async function generateDraft() {
    setDraftLoading(true)
    setAiDraft('')
    try {
      const res = await fetch('/api/ai/draft-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId: ticket.id }),
      })
      if (!res.ok) throw new Error('Failed to generate draft')
      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      let draft = ''
      while (reader) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') break
            try {
              const parsed = JSON.parse(data)
              draft += parsed.content ?? ''
              setAiDraft(draft)
            } catch {}
          }
        }
      }
      setReply(draft)
    } catch {
      toast.error('Failed to generate AI draft')
    } finally {
      setDraftLoading(false)
    }
  }

  async function sendReply() {
    if (!reply.trim()) return
    setLoading(true)
    try {
      const res = await fetch(`/api/tickets/${ticket.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: reply, isAiDraft: !!aiDraft }),
      })
      if (!res.ok) throw new Error('Failed to send reply')
      const newMessage = await res.json()
      setMessages([...messages, newMessage])
      setReply('')
      setAiDraft('')
      toast.success('Reply sent')
    } catch {
      toast.error('Failed to send reply')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Original ticket body */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={ticket.createdBy.image ?? undefined} />
              <AvatarFallback>{ticket.createdBy.name?.[0] ?? ticket.createdBy.email[0]}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-sm">{ticketAuthor.displayName}</span>
                {ticketAuthor.secondaryEmail && (
                  <span className="text-xs text-muted-foreground">{ticketAuthor.secondaryEmail}</span>
                )}
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(ticket.createdAt, { addSuffix: true })}
                </span>
              </div>
              <RichText content={ticket.body} className="mt-1" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Messages */}
      {messages.map((message) => {
        const author = getUserIdentity(message.author.name, message.author.email)

        return (
          <Card key={message.id} className={cn(message.author.id === currentUserId && 'border-primary/30')}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={message.author.image ?? undefined} />
                  <AvatarFallback>{message.author.name?.[0] ?? message.author.email[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{author.displayName}</span>
                    {author.secondaryEmail && (
                      <span className="text-xs text-muted-foreground">{author.secondaryEmail}</span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
                    </span>
                    {message.isAiDraft && (
                      <Badge variant="secondary" className="text-xs gap-1">
                        <Brain className="h-3 w-3" /> AI Draft
                      </Badge>
                    )}
                  </div>
                  <RichText content={message.body} className="mt-1" />
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}

      {/* Reply box */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Reply</span>
              <Button
                variant="outline"
                size="sm"
                onClick={generateDraft}
                disabled={draftLoading}
                className="gap-2"
              >
                <Brain className="h-3 w-3" />
                {draftLoading ? 'Generating...' : 'AI Draft'}
              </Button>
            </div>
            <div className="rounded-md border bg-muted/20 p-1">
              <div className="flex flex-wrap items-center gap-1">
                <Button type="button" variant="ghost" size="sm" onClick={() => wrapSelection('**', '**', 'bold text')}>
                  <Bold className="mr-1 h-3.5 w-3.5" /> Bold
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => wrapSelection('*', '*', 'italic text')}>
                  <Italic className="mr-1 h-3.5 w-3.5" /> Italic
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={insertLink}>
                  <Link2 className="mr-1 h-3.5 w-3.5" /> Link
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => formatSelectionAsList(false)}>
                  <List className="mr-1 h-3.5 w-3.5" /> Bullets
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => formatSelectionAsList(true)}>
                  <ListOrdered className="mr-1 h-3.5 w-3.5" /> Numbered
                </Button>
              </div>
            </div>

            <Tabs defaultValue="write" className="w-full">
              <TabsList>
                <TabsTrigger value="write">Write</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
              </TabsList>
              <TabsContent value="write">
                <Textarea
                  ref={replyRef}
                  placeholder="Write your reply..."
                  rows={6}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                />
              </TabsContent>
              <TabsContent value="preview">
                <div className="min-h-[148px] rounded-md border bg-background p-3">
                  {reply.trim() ? (
                    <RichText content={reply} />
                  ) : (
                    <p className="text-sm text-muted-foreground">Nothing to preview yet.</p>
                  )}
                </div>
              </TabsContent>
            </Tabs>
            <p className="text-xs text-muted-foreground">
              Supports **bold**, *italic*, links, and lists. Use Preview before sending.
            </p>
            <div className="flex justify-end">
              <Button onClick={sendReply} disabled={loading || !reply.trim()} className="gap-2">
                <Send className="h-4 w-4" />
                {loading ? 'Sending...' : 'Send Reply'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

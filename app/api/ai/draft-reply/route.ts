import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { DRAFT_REPLY_SYSTEM_PROMPT } from '@/lib/ai/prompts'
import { findSimilarArticles, formatRagContext } from '@/lib/ai/rag'
import { createChatClient, getAiProvider, getChatModel } from '@/lib/ai/provider'

function createDraftStreamResponse(text: string, delayMs = 30): Response {
  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      const words = text.split(' ')
      for (const word of words) {
        const data = JSON.stringify({ content: `${word} ` })
        controller.enqueue(encoder.encode(`data: ${data}\n\n`))
        await new Promise((r) => setTimeout(r, delayMs))
      }
      controller.enqueue(encoder.encode('data: [DONE]\n\n'))
      controller.close()
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}

function buildMockDraft(subject: string, note?: string): string {
  const prefix = note ? `${note}\n\n` : ''
  return `${prefix}Thank you for reaching out to our support team.\n\nI understand you're experiencing an issue with: "${subject}"\n\nI've reviewed your ticket and will look into this right away. Could you please provide any additional details that might help us resolve this faster?\n\nBest regards,\nSupport Team`
}

function isRateLimitError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const maybe = error as { status?: number; code?: string; type?: string }
  return (
    maybe.status === 429 ||
    maybe.code === 'rate_limit_exceeded' ||
    maybe.type === 'rate_limit_exceeded'
  )
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { ticketId } = await req.json()
  if (!ticketId) return NextResponse.json({ error: 'ticketId required' }, { status: 400 })

  const ticket = await db.ticket.findUnique({
    where: { id: ticketId },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
        select: {
          body: true,
          isAiDraft: true,
          author: { select: { role: true } },
        },
      },
    },
  })
  if (!ticket) return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })

  const provider = getAiProvider()
  const client = createChatClient()

  // If provider resolves to mock mode, return a mock stream
  if (provider === 'mock' || !client) {
    return createDraftStreamResponse(buildMockDraft(ticket.subject))
  }

  const messageHistory = ticket.messages
    .filter((m) => !m.isAiDraft)
    .map((m) => ({
      body: m.body,
      role: (m.author.role === 'AGENT' || m.author.role === 'ADMIN' || m.author.role === 'SUPER_ADMIN')
        ? 'agent' as const
        : 'customer' as const,
    }))

  // Use latest customer message for RAG search so context matches current topic
  const lastCustomerMessage = [...messageHistory].reverse().find((m) => m.role === 'customer')
  const ragQuery = lastCustomerMessage ? lastCustomerMessage.body : `${ticket.subject} ${ticket.body}`

  // Get RAG context
  let ragContext = ''
  if (session.user.organizationId) {
    const articles = await findSimilarArticles(ragQuery, session.user.organizationId)
    ragContext = formatRagContext(articles)
  }

  // Build multi-turn messages for OpenAI using proper roles
  const systemContext = ragContext
    ? `${DRAFT_REPLY_SYSTEM_PROMPT}\n\nRelevant Knowledge Base Articles:\n${ragContext}`
    : DRAFT_REPLY_SYSTEM_PROMPT

  const openAiMessages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
    { role: 'system', content: systemContext },
    // First message is always the original ticket
    { role: 'user', content: `Subject: ${ticket.subject}\n\n${ticket.body}` },
  ]

  // Append conversation history as proper user/assistant turns
  for (const msg of messageHistory) {
    openAiMessages.push({
      role: msg.role === 'agent' ? 'assistant' : 'user',
      content: msg.body,
    })
  }

  let aiStream
  try {
    aiStream = await client.chat.completions.create({
      model: getChatModel('draft'),
      messages: openAiMessages,
      stream: true,
      max_tokens: 500,
    })
  } catch (error) {
    if (isRateLimitError(error)) {
      console.warn('Draft generation rate-limited. Falling back to mock response.')
      return createDraftStreamResponse(
        buildMockDraft(ticket.subject, 'AI provider is rate-limited. Showing fallback draft.')
      )
    }

    console.error('Draft generation error. Falling back to mock response.', error)
    return createDraftStreamResponse(
      buildMockDraft(ticket.subject, 'AI provider is temporarily unavailable. Showing fallback draft.')
    )
  }

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      for await (const chunk of aiStream) {
        const content = chunk.choices[0]?.delta?.content
        if (content) {
          const data = JSON.stringify({ content })
          controller.enqueue(encoder.encode(`data: ${data}\n\n`))
        }
      }
      controller.enqueue(encoder.encode('data: [DONE]\n\n'))
      controller.close()
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}

import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { CLASSIFY_SYSTEM_PROMPT, buildClassifyPrompt } from '@/lib/ai/prompts'
import { createChatClient, getAiProvider, getChatModel } from '@/lib/ai/provider'

interface ClassificationResult {
  category: string
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  sentiment: string
  suggestedAssignee: string | null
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

function parseClassification(content: string | null | undefined): ClassificationResult {
  if (!content) return {} as ClassificationResult

  try {
    return JSON.parse(content) as ClassificationResult
  } catch {
    const fenced = content.match(/```json\s*([\s\S]*?)\s*```/i)?.[1] ??
      content.match(/```\s*([\s\S]*?)\s*```/i)?.[1]
    return JSON.parse(fenced ?? '{}') as ClassificationResult
  }
}

export async function POST(req: Request) {
  const { ticketId } = await req.json()
  if (!ticketId) return NextResponse.json({ error: 'ticketId required' }, { status: 400 })

  const ticket = await db.ticket.findUnique({
    where: { id: ticketId },
    select: { subject: true, body: true },
  })
  if (!ticket) return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })

  const provider = getAiProvider()
  const client = createChatClient()

  if (provider === 'mock' || !client) {
    return NextResponse.json({ skipped: true, provider: 'mock' })
  }

  try {
    const response = await client.chat.completions.create({
      model: getChatModel('classify'),
      messages: [
        { role: 'system', content: CLASSIFY_SYSTEM_PROMPT },
        { role: 'user', content: buildClassifyPrompt(ticket.subject, ticket.body) },
      ],
      max_tokens: 200,
      ...(provider === 'openai' ? { response_format: { type: 'json_object' as const } } : {}),
    })

    const result = parseClassification(response.choices[0].message.content)

    await db.ticket.update({
      where: { id: ticketId },
      data: {
        category: result.category,
        priority: result.priority ?? 'MEDIUM',
        sentiment: result.sentiment,
      },
    })

    return NextResponse.json({ ...result, provider })
  } catch (error) {
    if (isRateLimitError(error)) {
      console.warn('Classification rate-limited. Skipping AI classification for this ticket.')
      return NextResponse.json({ skipped: true, provider, reason: 'rate_limited' })
    }

    console.error('Classification error:', error)
    return NextResponse.json({ error: 'Classification failed' }, { status: 500 })
  }
}

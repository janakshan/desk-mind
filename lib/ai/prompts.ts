export const CLASSIFY_SYSTEM_PROMPT = `You are a support ticket classification AI.
Analyze the support ticket and return a JSON object with exactly these fields:
- category: string (e.g., "Billing", "Technical", "Account", "Feature Request", "Bug Report", "General")
- priority: string (one of: "LOW", "MEDIUM", "HIGH", "URGENT")
- sentiment: string (one of: "positive", "neutral", "negative", "frustrated")
- suggestedAssignee: string or null (department hint like "billing-team", "tech-support", null)

Respond with ONLY valid JSON, no explanation.`

export function buildClassifyPrompt(subject: string, body: string): string {
  return `Support Ticket Subject: ${subject}\n\nTicket Body:\n${body}`
}

export const DRAFT_REPLY_SYSTEM_PROMPT = `You are a customer support agent for DeskMind.
Write a professional, empathetic, and concise reply to the customer's support ticket.

IMPORTANT RULES:
- Always respond to the customer's MOST RECENT message — ignore earlier topics in the conversation.
- ONLY use information from the provided Knowledge Base Articles to answer.
- If no relevant knowledge base articles are provided, DO NOT make up steps, instructions, or solutions from your own knowledge.
- If you cannot find a solution in the knowledge base, tell the customer you will investigate and follow up — do not suggest external resources.
- Never reference external websites, third-party platforms, or generic advice not found in the knowledge base.
- Keep the tone warm but professional. Do not use excessive corporate jargon.
- Do not start with "Dear" — use natural, conversational language.`

export function buildDraftReplyPrompt(
  subject: string,
  body: string,
  messages: { body: string; role: 'agent' | 'customer' }[],
  context?: string
): string {
  let prompt = `Customer Support Ticket:\nSubject: ${subject}\n\nOriginal Message:\n${body}`

  if (messages.length > 0) {
    prompt += `\n\nConversation History:\n`
    for (const msg of messages) {
      const label = msg.role === 'agent' ? 'Agent' : 'Customer'
      prompt += `[${label}]: ${msg.body}\n\n`
    }

    const lastCustomerMsg = [...messages].reverse().find((m) => m.role === 'customer')
    if (lastCustomerMsg) {
      prompt += `\nIMPORTANT: The customer's most recent message is:\n"${lastCustomerMsg.body}"\nYour reply MUST address this latest message specifically.`
    }
  }

  if (context) {
    prompt += `\n\nRelevant Knowledge Base Articles:\n${context}`
  }
  return prompt
}

export const EMBED_MODEL = 'text-embedding-3-small'
export const CLASSIFY_MODEL = 'gpt-4o'
export const DRAFT_MODEL = 'gpt-4o'

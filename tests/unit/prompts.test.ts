import { describe, it, expect } from 'vitest'
import {
  buildClassifyPrompt,
  buildDraftReplyPrompt,
  CLASSIFY_SYSTEM_PROMPT,
  DRAFT_REPLY_SYSTEM_PROMPT,
} from '@/lib/ai/prompts'

describe('buildClassifyPrompt', () => {
  it('includes subject and body', () => {
    const prompt = buildClassifyPrompt('Password reset not working', 'I cannot reset my password')
    expect(prompt).toContain('Password reset not working')
    expect(prompt).toContain('I cannot reset my password')
  })

  it('labels subject and body sections', () => {
    const prompt = buildClassifyPrompt('Test subject', 'Test body')
    expect(prompt).toContain('Subject')
    expect(prompt).toContain('Body')
  })
})

describe('buildDraftReplyPrompt', () => {
  it('includes ticket subject and body', () => {
    const prompt = buildDraftReplyPrompt('Login issue', 'Cannot log in', undefined)
    expect(prompt).toContain('Login issue')
    expect(prompt).toContain('Cannot log in')
  })

  it('includes RAG context when provided', () => {
    const context = '[Article 1] How to reset password\nStep 1: Visit the login page'
    const prompt = buildDraftReplyPrompt('Password issue', 'Help me', context)
    expect(prompt).toContain(context)
    expect(prompt).toContain('Knowledge Base')
  })

  it('excludes knowledge base section when no context', () => {
    const prompt = buildDraftReplyPrompt('Issue', 'Help', undefined)
    expect(prompt).not.toContain('Knowledge Base')
  })
})

describe('system prompts', () => {
  it('classify prompt instructs JSON output', () => {
    expect(CLASSIFY_SYSTEM_PROMPT).toContain('JSON')
    expect(CLASSIFY_SYSTEM_PROMPT).toContain('category')
    expect(CLASSIFY_SYSTEM_PROMPT).toContain('priority')
    expect(CLASSIFY_SYSTEM_PROMPT).toContain('sentiment')
  })

  it('draft reply prompt defines agent role', () => {
    expect(DRAFT_REPLY_SYSTEM_PROMPT).toContain('support agent')
  })
})

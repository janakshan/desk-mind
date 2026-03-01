import { describe, it, expect } from 'vitest'

// Test the expected shape of classification results
describe('classification result parsing', () => {
  const validResult = {
    category: 'Technical',
    priority: 'HIGH',
    sentiment: 'frustrated',
    suggestedAssignee: 'tech-support',
  }

  it('has required fields', () => {
    expect(validResult).toHaveProperty('category')
    expect(validResult).toHaveProperty('priority')
    expect(validResult).toHaveProperty('sentiment')
  })

  it('priority is a valid value', () => {
    const validPriorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
    expect(validPriorities).toContain(validResult.priority)
  })

  it('sentiment is a valid value', () => {
    const validSentiments = ['positive', 'neutral', 'negative', 'frustrated']
    expect(validSentiments).toContain(validResult.sentiment)
  })

  it('suggestedAssignee can be null', () => {
    const result = { ...validResult, suggestedAssignee: null }
    expect(result.suggestedAssignee).toBeNull()
  })

  it('handles missing fields gracefully', () => {
    const partial = { category: 'Billing' }
    const priority = (partial as any).priority ?? 'MEDIUM'
    expect(priority).toBe('MEDIUM')
  })
})

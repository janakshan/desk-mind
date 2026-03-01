import { describe, expect, it } from 'vitest'
import { getAiProvider, getChatModel, getEmbeddingAvailability } from '@/lib/ai/provider'

describe('getAiProvider', () => {
  it('selects openai in auto mode when both keys are present', () => {
    const provider = getAiProvider({
      AI_PROVIDER: 'auto',
      OPENAI_API_KEY: 'sk-openai-real',
      GEMINI_API_KEY: 'gsk_gemini_real',
    })

    expect(provider).toBe('openai')
  })

  it('selects gemini in auto mode when only gemini key is present', () => {
    const provider = getAiProvider({
      AI_PROVIDER: 'auto',
      OPENAI_API_KEY: '',
      GEMINI_API_KEY: 'gsk_gemini_real',
    })

    expect(provider).toBe('gemini')
  })

  it('returns mock when keys are placeholder values', () => {
    const provider = getAiProvider({
      AI_PROVIDER: 'auto',
      OPENAI_API_KEY: 'placeholder-openai-key',
      GEMINI_API_KEY: 'placeholder-gemini-key',
    })

    expect(provider).toBe('mock')
  })

  it('honors explicit mock mode', () => {
    const provider = getAiProvider({
      AI_PROVIDER: 'mock',
      OPENAI_API_KEY: 'sk-openai-real',
      GEMINI_API_KEY: 'gsk_gemini_real',
    })

    expect(provider).toBe('mock')
  })

  it('falls back to mock if explicit provider key is missing', () => {
    const openaiProvider = getAiProvider({
      AI_PROVIDER: 'openai',
      OPENAI_API_KEY: '',
      GEMINI_API_KEY: 'gsk_gemini_real',
    })

    const geminiProvider = getAiProvider({
      AI_PROVIDER: 'gemini',
      OPENAI_API_KEY: 'sk-openai-real',
      GEMINI_API_KEY: '',
    })

    expect(openaiProvider).toBe('mock')
    expect(geminiProvider).toBe('mock')
  })
})

describe('getChatModel', () => {
  it('uses OpenAI models by default', () => {
    const classifyModel = getChatModel('classify', {
      AI_PROVIDER: 'auto',
      OPENAI_API_KEY: 'sk-openai-real',
      GEMINI_API_KEY: '',
    })
    const draftModel = getChatModel('draft', {
      AI_PROVIDER: 'auto',
      OPENAI_API_KEY: 'sk-openai-real',
      GEMINI_API_KEY: '',
    })

    expect(classifyModel).toBe('gpt-4o')
    expect(draftModel).toBe('gpt-4o')
  })

  it('uses configured Gemini model when Gemini is selected', () => {
    const model = getChatModel('classify', {
      AI_PROVIDER: 'gemini',
      OPENAI_API_KEY: '',
      GEMINI_API_KEY: 'gsk_gemini_real',
      GEMINI_MODEL: 'gemini-2.0-flash',
    })

    expect(model).toBe('gemini-2.0-flash')
  })
})

describe('getEmbeddingAvailability', () => {
  it('enables embeddings with OpenAI key', () => {
    const availability = getEmbeddingAvailability({
      OPENAI_API_KEY: 'sk-openai-real',
      GEMINI_API_KEY: '',
    })

    expect(availability.enabled).toBe(true)
    expect(availability.reason).toBeUndefined()
  })

  it('returns a clear reason when only Gemini key is configured', () => {
    const availability = getEmbeddingAvailability({
      OPENAI_API_KEY: '',
      GEMINI_API_KEY: 'gsk_gemini_real',
    })

    expect(availability.enabled).toBe(false)
    expect(availability.reason).toContain('OpenAI-only')
  })
})

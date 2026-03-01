import OpenAI from 'openai'
import { CLASSIFY_MODEL, DRAFT_MODEL } from './prompts'

export type AiProvider = 'openai' | 'gemini' | 'mock'
export type AiTask = 'classify' | 'draft'

const GEMINI_BASE_URL_DEFAULT = 'https://generativelanguage.googleapis.com/v1beta/openai'
const GEMINI_MODEL_DEFAULT = 'gemini-2.5-flash'

type EnvLike = NodeJS.ProcessEnv | Record<string, string | undefined>

function hasRealKey(value?: string): boolean {
  return !!value && !value.startsWith('placeholder')
}

function normalizeProvider(value?: string): string {
  return value?.trim().toLowerCase() ?? ''
}

export function getAiProvider(env: EnvLike = process.env): AiProvider {
  const explicit = normalizeProvider(env.AI_PROVIDER)

  if (explicit === 'mock') return 'mock'
  if (explicit === 'openai') return hasRealKey(env.OPENAI_API_KEY) ? 'openai' : 'mock'
  if (explicit === 'gemini') return hasRealKey(env.GEMINI_API_KEY) ? 'gemini' : 'mock'

  if (hasRealKey(env.OPENAI_API_KEY)) return 'openai'
  if (hasRealKey(env.GEMINI_API_KEY)) return 'gemini'

  return 'mock'
}

export function createChatClient(env: EnvLike = process.env): OpenAI | null {
  const provider = getAiProvider(env)

  if (provider === 'openai') {
    return new OpenAI({ apiKey: env.OPENAI_API_KEY })
  }

  if (provider === 'gemini') {
    return new OpenAI({
      apiKey: env.GEMINI_API_KEY,
      baseURL: env.GEMINI_BASE_URL || GEMINI_BASE_URL_DEFAULT,
    })
  }

  return null
}

export function getChatModel(task: AiTask, env: EnvLike = process.env): string {
  const provider = getAiProvider(env)
  if (provider === 'gemini') {
    return env.GEMINI_MODEL || GEMINI_MODEL_DEFAULT
  }

  return task === 'classify' ? CLASSIFY_MODEL : DRAFT_MODEL
}

export function getEmbeddingAvailability(
  env: EnvLike = process.env
): { enabled: boolean; reason?: string } {
  if (hasRealKey(env.OPENAI_API_KEY)) {
    return { enabled: true }
  }

  if (hasRealKey(env.GEMINI_API_KEY)) {
    return {
      enabled: false,
      reason: 'Embeddings are OpenAI-only in this version. Add OPENAI_API_KEY to enable pgvector.',
    }
  }

  return {
    enabled: false,
    reason: 'No real OPENAI_API_KEY configured. Embeddings are skipped in placeholder mode.',
  }
}

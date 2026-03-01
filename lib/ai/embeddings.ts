import OpenAI from 'openai'
import { EMBED_MODEL } from './prompts'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: EMBED_MODEL,
    input: text,
    encoding_format: 'float',
  })
  return response.data[0].embedding
}

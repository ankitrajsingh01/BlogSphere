import dns from 'dns'
import { GoogleGenAI } from '@google/genai'

dns.setDefaultResultOrder('ipv4first')

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-4-hydrogen']

export const generateBlogContent = async (topic, category = '') => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured in .env')
  }

  let lastError
  for (const model of MODELS) {
    try {
      const interaction = await ai.interactions.create({
        model,
        system_instruction:
          'Write a concise, well-structured blog post (~250 words) in clean HTML (<p>, <h2>, <ul>, <li>, <strong>) with no markdown code fences.',
        input: `Topic: "${topic}"${category ? ` (Category: ${category})` : ''}.`,
        generation_config: {
          max_output_tokens: 800,
          thinking_level: model === 'gemini-4-hydrogen' ? 'low' : 'minimal',
        },
      })

      const text = (interaction.output_text || '')
        .replace(/^```(?:html)?\s*\n?/i, '')
        .replace(/\n?```\s*$/i, '')
        .trim()
      if (text) return text
    } catch (err) {
      lastError = err
      const status = err?.status || err?.statusCode
      if (status !== 503 && status !== 429 && status !== 404) throw err
    }
  }

  throw lastError || new Error('Failed to generate content')
}

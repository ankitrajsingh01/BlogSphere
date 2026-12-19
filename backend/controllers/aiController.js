import { generateBlogContent } from '../config/gemini.js'

export const generateContent = async (req, res) => {
  try {
    const topic = String(req.body?.topic || '').trim()
    const category = String(req.body?.category || '').trim()

    if (!topic) {
      return res.status(400).json({ message: 'Please enter a topic or blog title first.' })
    }

    const content = await generateBlogContent(topic, category)
    if (!content) {
      return res.status(502).json({ message: 'AI returned an empty response. Try again.' })
    }

    return res.status(200).json({ content })
  } catch (error) {
    const status = error?.status || error?.statusCode || 500
    const message =
      status === 503
        ? 'Gemini AI is temporarily busy due to high demand. Please try again shortly.'
        : status === 429
        ? 'Gemini rate limit reached. Please wait a moment and try again.'
        : error?.message || 'Failed to generate content'
    return res.status(status).json({ message })
  }
}

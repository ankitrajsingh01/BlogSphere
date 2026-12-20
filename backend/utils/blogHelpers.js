import mongoose from 'mongoose'
import Blog from '../models/Blog.js'

export const normalizeContent = (content) => {
  if (Array.isArray(content)) {
    return content.map((item) => String(item).trim()).filter(Boolean)
  }
  if (typeof content !== 'string') return []

  const trimmed = content.trim()
  if (!trimmed) return []

  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed)
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean)
      }
    } catch {
      // Fallback to HTML/newline handling
    }
  }

  // Preserve rich HTML strings intact instead of splitting on newlines
  if (/^<[a-z][\s\S]*>/i.test(trimmed)) {
    return [trimmed]
  }

  return trimmed
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
}

export const parseIdArray = (value) => {
  if (!value) return []
  if (Array.isArray(value)) return value.map(String)
  if (typeof value !== 'string') return []

  const trimmed = value.trim()
  if (!trimmed) return []

  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed)
      if (Array.isArray(parsed)) return parsed.map(String)
    } catch {
      return []
    }
  }

  return trimmed.split(',').map((s) => s.trim()).filter(Boolean)
}

export const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id)

export const findBlogByIdOrSendError = async (id, res) => {
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid blog ID' })
    return null
  }

  const blog = await Blog.findById(id)
  if (!blog) {
    res.status(404).json({ message: 'Blog not found' })
    return null
  }

  return blog
}

export const PUBLIC_AUTHOR_FIELDS = 'name avatar'

export const canManageBlog = (blog, user) =>
  blog.author.toString() === user.id || user.role === 'admin'

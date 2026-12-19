/**
 * Returns a human-readable relative time string (e.g., "Just now", "5m ago", "2h ago", "3d ago").
 */
export const formatRelativeDate = (dateStr) => {
  if (!dateStr) return ''
  const timestamp = new Date(dateStr).getTime()
  if (Number.isNaN(timestamp)) return ''

  const diffMs = Math.max(0, Date.now() - timestamp)
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`

  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`

  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`

  const months = Math.floor(days / 30)
  if (months < 12) return `${months}mo ago`

  const years = Math.floor(days / 365)
  return `${years}y ago`
}

/**
 * Estimates reading time from blog title, summary, and rich-text/plain content (~200 wpm).
 */
export const calculateReadTime = (blog) => {
  if (!blog) return '1 min read'

  const contentText = Array.isArray(blog.content)
    ? blog.content.join(' ')
    : String(blog.content || '')

  const combined = `${blog.title || ''} ${blog.summary || ''} ${contentText}`
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  const wordCount = combined ? combined.split(' ').length : 0
  const minutes = Math.max(1, Math.ceil(wordCount / 200))
  return `${minutes} min read`
}

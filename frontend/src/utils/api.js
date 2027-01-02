import axiosInstance from '../api/axios'

const handleRequest = async (requestPromise) => {
  try {
    const response = await requestPromise
    return response.data
  } catch (error) {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.'
    const err = new Error(message)
    err.status = error.response?.status
    throw err
  }
}

const multipartConfig = (payload) => {
  if (payload instanceof FormData) {
    return {
      transformRequest: [
        (data, headers) => {
          if (headers && typeof headers.delete === 'function') {
            headers.delete('Content-Type')
          } else if (headers) {
            delete headers['Content-Type']
          }
          return data
        },
      ],
    }
  }
  return {}
}

export const signupUser = ({ name, email, password }) =>
  handleRequest(axiosInstance.post('/api/auth/signup', { name, email, password }))

export const loginUser = ({ email, password }) =>
  handleRequest(axiosInstance.post('/api/auth/login', { email, password }))

export const logoutUser = () => handleRequest(axiosInstance.post('/api/auth/logout'))

export const fetchCurrentUser = () => handleRequest(axiosInstance.get('/api/auth/me'))

export const updateUserProfile = (payload) =>
  handleRequest(axiosInstance.put('/api/auth/profile', payload))

export const changeUserPassword = ({ currentPassword, newPassword }) =>
  handleRequest(axiosInstance.put('/api/auth/password', { currentPassword, newPassword }))

export const fetchBlogs = (params = {}) =>
  handleRequest(axiosInstance.get('/api/blogs', { params }))

export const fetchBlogById = (id) =>
  handleRequest(axiosInstance.get(`/api/blogs/${id}`))

export const createBlogPost = (blogPayload) =>
  handleRequest(
    axiosInstance.post('/api/blogs', blogPayload, multipartConfig(blogPayload))
  )

export const updateBlogPost = (id, blogPayload) =>
  handleRequest(
    axiosInstance.put(`/api/blogs/${id}`, blogPayload, multipartConfig(blogPayload))
  )

export const deleteBlogPost = (id) =>
  handleRequest(axiosInstance.delete(`/api/blogs/${id}`))

export const fetchMyDashboard = () =>
  handleRequest(axiosInstance.get('/api/blogs/dashboard/me'))

export const toggleLikeBlogPost = (id) =>
  handleRequest(axiosInstance.post(`/api/blogs/${id}/like`))

export const fetchBlogComments = (id, sort = 'newest') =>
  handleRequest(axiosInstance.get(`/api/blogs/${id}/comments`, { params: { sort } }))

export const addBlogComment = (id, text, parentCommentId = null) =>
  handleRequest(
    axiosInstance.post(
      `/api/blogs/${id}/comments`,
      parentCommentId ? { text, parentCommentId } : { text }
    )
  )

export const updateBlogComment = (blogId, commentId, text) =>
  handleRequest(
    axiosInstance.patch(`/api/blogs/${blogId}/comments/${commentId}`, { text })
  )

export const deleteBlogComment = (blogId, commentId) =>
  handleRequest(axiosInstance.delete(`/api/blogs/${blogId}/comments/${commentId}`))

export const toggleLikeComment = (blogId, commentId) =>
  handleRequest(axiosInstance.post(`/api/blogs/${blogId}/comments/${commentId}/like`))

export const toggleSaveBlogPost = (id) =>
  handleRequest(axiosInstance.post(`/api/blogs/${id}/save`))

export const generateBlogWithAI = ({ topic, category }) =>
  handleRequest(axiosInstance.post('/api/ai/generate', { topic, category }))

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const raceWithAbort = (promise, signal) => {
  if (!signal) return promise
  if (signal.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'))
  }
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'))
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort)
        resolve(value)
      },
      (error) => {
        signal.removeEventListener('abort', onAbort)
        reject(error)
      }
    )
  })
}

let activeWarmupPromise = null
let lastAwakeAt = 0
const WARM_CACHE_MS = 60 * 1000

export const checkBackendHealth = async ({ timeout = 30000, signal } = {}) => {
  const response = await axiosInstance.get('/api/health', { timeout, signal })
  lastAwakeAt = Date.now()
  return response.data
}

const isLocalBackend = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(
  axiosInstance.defaults.baseURL || ''
)

/**
 * Ping `/api/health` until the backend is awake (Render free tier cold starts can take ~50-90s).
 * Deduplicates concurrent wake-up calls and caches recent health checks briefly.
 */
export const wakeUpServer = async ({
  maxWaitMs = isLocalBackend ? 5000 : 120000,
  requestTimeoutMs = isLocalBackend ? 3000 : 15000,
  retryDelayMs = isLocalBackend ? 1000 : 2500,
  signal,
} = {}) => {
  if (Date.now() - lastAwakeAt < WARM_CACHE_MS) {
    return { status: 'ok', cached: true }
  }

  if (!activeWarmupPromise) {
    activeWarmupPromise = (async () => {
      const deadline = Date.now() + maxWaitMs
      while (true) {
        try {
          return await checkBackendHealth({ timeout: requestTimeoutMs })
        } catch (error) {
          if (Date.now() >= deadline) {
            const message = isLocalBackend
              ? 'Local backend server is not responding. Make sure the backend is running on port 5000.'
              : error?.response?.data?.message ||
                'Server is taking longer than expected to wake up. Please try again in a moment.'
            throw new Error(message)
          }
          await wait(retryDelayMs)
        }
      }
    })().finally(() => {
      activeWarmupPromise = null
    })
  }

  return raceWithAbort(activeWarmupPromise, signal)
}

export const saveAuthSession = ({ user }) => {
  if (user) {
    localStorage.setItem('user', JSON.stringify(user))
    window.dispatchEvent(new Event('auth-user-updated'))
  }
}

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const clearAuthSession = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

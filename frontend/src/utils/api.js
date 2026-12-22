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

export const addBlogComment = (id, text) =>
  handleRequest(axiosInstance.post(`/api/blogs/${id}/comments`, { text }))

export const toggleSaveBlogPost = (id) =>
  handleRequest(axiosInstance.post(`/api/blogs/${id}/save`))

export const generateBlogWithAI = ({ topic, category }) =>
  handleRequest(axiosInstance.post('/api/ai/generate', { topic, category }))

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

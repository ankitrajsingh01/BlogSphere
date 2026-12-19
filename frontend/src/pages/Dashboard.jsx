import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import Navbar from '../components/Navbar'
import ViewAllButton from '../components/ViewAllButton'
import { getUserAvatarColor } from '../utils/avatarColor'
import Loader from '../components/loader'
import {
  clearAuthSession,
  deleteBlogPost,
  fetchCurrentUser,
  fetchMyDashboard,
  getStoredUser,
  saveAuthSession,
} from '../utils/api'

const formatDate = (isoDate) => {
  if (!isoDate) return ''
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'my-blogs', label: 'My Blogs' },
  { id: 'likes', label: 'Likes' },
  { id: 'comments', label: 'Comments' },
  { id: 'saved', label: 'Saved' },
]

const SidebarIcon = ({ id, active }) => {
  const color = active ? 'text-[#5B3DF5]' : 'text-slate-500'
  switch (id) {
    case 'dashboard':
      return (
        <svg className={`w-4.5 h-4.5 ${color}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />
        </svg>
      )
    case 'my-blogs':
      return (
        <svg className={`w-4.5 h-4.5 ${color}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="4" y="3" width="16" height="18" rx="2.5" />
          <path d="M8 8h8M8 12h8M8 16h5" strokeLinecap="round" />
        </svg>
      )
    case 'likes':
      return (
        <svg className={`w-4.5 h-4.5 ${color}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.5s-7.5-4.35-9.5-9.15C1.15 8.1 3.15 4.5 6.85 4.5c2.05 0 3.7 1.1 5.15 2.75C13.45 5.6 15.1 4.5 17.15 4.5c3.7 0 5.7 3.6 4.35 6.85-2 4.8-9.5 9.15-9.5 9.15z" />
        </svg>
      )
    case 'comments':
      return (
        <svg className={`w-4.5 h-4.5 ${color}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
        </svg>
      )
    case 'saved':
      return (
        <svg className={`w-4.5 h-4.5 ${color}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
      )
    default:
      return null
  }
}

const BlogRowCard = ({ blog, onDelete, deletingId }) => {
  const isDraft = blog.status === 'draft'
  const likesCount = blog.likes?.length || 0
  const commentsCount = blog.comments?.length || 0

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
        <Link
          to={`/blog/${blog._id}`}
          className="w-full sm:w-36 h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0 block"
        >
          {blog.image ? (
            <img
              src={blog.image}
              alt={blog.title}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#5B3DF5] to-[#7C3AED] flex items-center justify-center px-3 text-center">
              <span className="text-white text-xs font-semibold line-clamp-2">
                {blog.title}
              </span>
            </div>
          )}
        </Link>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Link to={`/blog/${blog._id}`}>
              <h3 className="text-base sm:text-[17px] font-bold text-slate-900 hover:text-[#5B3DF5] transition-colors truncate">
                {blog.title}
              </h3>
            </Link>
            {isDraft && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                Draft
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-slate-500">
            {isDraft ? 'Saved' : 'Published'} on {formatDate(blog.createdAt)}
          </p>

          <div className="mt-2.5 flex items-center gap-4 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1">
              <svg className="w-4 h-4 text-[#5B3DF5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.5s-7.5-4.35-9.5-9.15C1.15 8.1 3.15 4.5 6.85 4.5c2.05 0 3.7 1.1 5.15 2.75C13.45 5.6 15.1 4.5 17.15 4.5c3.7 0 5.7 3.6 4.35 6.85-2 4.8-9.5 9.15-9.5 9.15z" />
              </svg>
              <span>{likesCount}</span>
            </span>

            <span className="inline-flex items-center gap-1">
              <svg className="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
              </svg>
              <span>{commentsCount}</span>
            </span>
          </div>
        </div>
      </div>

      {onDelete && (
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={`/edit-blog/${blog._id}`}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-[#5B3DF5] bg-[#EDE9FE]/80 hover:bg-[#EDE9FE] transition-colors"
          >
            Edit
          </Link>
          <button
            type="button"
            onClick={() => onDelete(blog._id)}
            disabled={deletingId === blog._id}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            {deletingId === blog._id ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      )}
    </div>
  )
}

const Dashboard = () => {
  const [user, setUser] = useState(() => getStoredUser())
  const [activeTab, setActiveTab] = useState('dashboard')
  const [blogFilter, setBlogFilter] = useState('all')
  const [dashboard, setDashboard] = useState({
    stats: { totalBlogs: 0, publishedCount: 0, draftCount: 0, totalLikes: 0, totalComments: 0 },
    myBlogs: [],
    likedBlogs: [],
    receivedComments: [],
    savedBlogs: [],
  })
  const [isLoading, setIsLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)
  const [avatarFailed, setAvatarFailed] = useState(false)

  useEffect(() => {
    let active = true
    const loadDashboard = async () => {
      try {
        const [meRes, dashRes] = await Promise.all([
          fetchCurrentUser().catch(() => null),
          fetchMyDashboard(),
        ])
        if (!active) return
        if (meRes?.user) {
          saveAuthSession(meRes)
          setUser(meRes.user)
          setAvatarFailed(false)
        }
        if (dashRes) {
          setDashboard(dashRes)
        }
      } catch (err) {
        if (!active) return
        if (err.status === 401) {
          clearAuthSession()
          setUser(null)
        } else {
          toast.error(err.message || 'Failed to load dashboard.')
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }
    loadDashboard()
    return () => {
      active = false
    }
  }, [])

  const handleDeleteBlog = async (blogId) => {
    try {
      setDeletingId(blogId)
      await deleteBlogPost(blogId)
      const fresh = await fetchMyDashboard()
      setDashboard(fresh)
      toast.success('Blog deleted successfully!')
    } catch (err) {
      toast.error(err.message || 'Failed to delete blog.')
    } finally {
      setDeletingId(null)
    }
  }

  const filteredMyBlogs = useMemo(() => {
    if (blogFilter === 'published') {
      return dashboard.myBlogs.filter((b) => b.status === 'published')
    }
    if (blogFilter === 'draft') {
      return dashboard.myBlogs.filter((b) => b.status === 'draft')
    }
    return dashboard.myBlogs
  }, [dashboard.myBlogs, blogFilter])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white text-slate-900">
        <Navbar showSearch={false} />
        <Loader fullScreen text="Loading your dashboard..." />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#F4F2FF] via-white to-[#F7F6FF] text-slate-900">
        <Navbar showSearch={false} />
        <main className="max-w-xl mx-auto px-5 sm:px-8 py-24 text-center animate-fade-up">
          <h1 className="font-dashboard text-3xl font-extrabold text-slate-900">Sign in to view your dashboard</h1>
          <p className="mt-2.5 text-slate-600">
            Track your published blogs, likes, comments, and saved articles in one place.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex items-center px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] rounded-full shadow-md shadow-indigo-500/25"
          >
            Go to Login
          </Link>
        </main>
      </div>
    )
  }

  const { stats, myBlogs, likedBlogs, receivedComments, savedBlogs } = dashboard

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <Navbar showSearch={false} />

      <div className="relative z-0 flex-1 w-full grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-74px)]">
        {/* Left Square Full-Height Sidebar */}
        <aside className="lg:col-span-3 xl:col-span-2 bg-gradient-to-b from-[#F6F4FF] to-[#F9F8FF] border-b lg:border-b-0 lg:border-r border-indigo-100/90 p-5 sm:p-6 flex flex-col">
          {/* User Info Header */}
          <div className="flex items-center gap-3 pb-5 mb-5 border-b border-indigo-100/90">
            {user.avatar && !avatarFailed ? (
              <img
                src={user.avatar}
                alt={user.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-11 h-11 rounded-full object-cover ring-2 ring-indigo-200 shrink-0"
              />
            ) : (
              <span
                className={`w-11 h-11 rounded-full ${getUserAvatarColor(user)} text-white text-sm font-bold flex items-center justify-center uppercase shrink-0`}
              >
                {user.name?.charAt(0) || 'U'}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          </div>

          {/* Sidebar Nav */}
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0" aria-label="Dashboard menu">
            {SIDEBAR_ITEMS.map((item) => {
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-none lg:rounded-r-xl text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#EDE9FE] text-[#5B3DF5] font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/75'
                  }`}
                >
                  {isActive && (
                    <span
                      className="hidden lg:block absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#5B3DF5]"
                      aria-hidden="true"
                    />
                  )}
                  <SidebarIcon id={item.id} active={isActive} />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Right Full-Screen Content Panel */}
        <main className="lg:col-span-9 xl:col-span-10 p-6 sm:p-10 bg-white">
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-7 animate-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-dashboard text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                  My Dashboard
                </h1>
                <Link
                  to="/add-blog"
                  className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] rounded-full shadow-sm shadow-indigo-500/25 hover:-translate-y-0.5 transition-all"
                >
                  + Add Blog
                </Link>
              </div>

                {/* 3 Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Card 1: My Blogs */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 flex items-center gap-4 shadow-2xs">
                    <span className="w-12 h-12 rounded-full bg-[#EDE9FE] text-[#5B3DF5] flex items-center justify-center shrink-0">
                      <svg className="w-5.5 h-5.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5Z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-2xl font-extrabold text-slate-900 leading-tight">
                        {stats.totalBlogs}
                      </p>
                      <p className="text-xs font-medium text-slate-500">
                        My Blogs ({stats.publishedCount} published)
                      </p>
                    </div>
                  </div>

                  {/* Card 2: Total Likes */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 flex items-center gap-4 shadow-2xs">
                    <span className="w-12 h-12 rounded-full bg-rose-100/80 text-rose-500 flex items-center justify-center shrink-0">
                      <svg className="w-5.5 h-5.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.5s-7.5-4.35-9.5-9.15C1.15 8.1 3.15 4.5 6.85 4.5c2.05 0 3.7 1.1 5.15 2.75C13.45 5.6 15.1 4.5 17.15 4.5c3.7 0 5.7 3.6 4.35 6.85-2 4.8-9.5 9.15-9.5 9.15z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-2xl font-extrabold text-slate-900 leading-tight">
                        {stats.totalLikes}
                      </p>
                      <p className="text-xs font-medium text-slate-500">Total Likes</p>
                    </div>
                  </div>

                  {/* Card 3: Comments */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 flex items-center gap-4 shadow-2xs">
                    <span className="w-12 h-12 rounded-full bg-emerald-100/80 text-emerald-600 flex items-center justify-center shrink-0">
                      <svg className="w-5.5 h-5.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-2xl font-extrabold text-slate-900 leading-tight">
                        {stats.totalComments}
                      </p>
                      <p className="text-xs font-medium text-slate-500">Comments</p>
                    </div>
                  </div>
                </div>

                {/* Recent My Blogs List */}
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-dashboard text-lg font-extrabold text-slate-900">My Blogs</h2>
                    {myBlogs.length > 0 && (
                      <ViewAllButton onClick={() => setActiveTab('my-blogs')} />
                    )}
                  </div>

                  {myBlogs.length > 0 ? (
                    <div className="space-y-4">
                      {myBlogs.slice(0, 3).map((blog) => (
                        <BlogRowCard
                          key={blog._id}
                          blog={blog}
                          onDelete={handleDeleteBlog}
                          deletingId={deletingId}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-indigo-200 bg-[#F9F8FF] p-8 text-center">
                      <p className="text-sm font-medium text-slate-600">
                        You haven&apos;t published any blogs yet.
                      </p>
                      <Link
                        to="/add-blog"
                        className="mt-3 inline-block px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] rounded-full"
                      >
                        Write Your First Blog
                      </Link>
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* TAB 2: MY BLOGS */}
            {activeTab === 'my-blogs' && (
              <div className="space-y-5 animate-fade-up">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h1 className="font-dashboard text-2xl sm:text-3xl font-extrabold text-slate-950">
                    My Blogs ({myBlogs.length})
                  </h1>
                  <div className="flex items-center gap-1.5 bg-[#F5F3FF] p-1 rounded-full border border-indigo-100">
                    {['all', 'published', 'draft'].map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setBlogFilter(key)}
                        className={`px-3.5 py-1 rounded-full text-xs font-semibold capitalize transition-all cursor-pointer ${
                          blogFilter === key
                            ? 'bg-white text-[#5B3DF5] shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {key}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredMyBlogs.length > 0 ? (
                  <div className="space-y-4">
                    {filteredMyBlogs.map((blog) => (
                      <BlogRowCard
                        key={blog._id}
                        blog={blog}
                        onDelete={handleDeleteBlog}
                        deletingId={deletingId}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 py-8 text-center">
                    No blogs found in this filter.
                  </p>
                )}
              </div>
            )}

            {/* TAB 3: LIKES */}
            {activeTab === 'likes' && (
              <div className="space-y-6 animate-fade-up">
                <div>
                  <h1 className="font-dashboard text-2xl sm:text-3xl font-extrabold text-slate-950">Likes Overview</h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Total likes received on your blogs: <strong className="text-rose-600">{stats.totalLikes}</strong>
                  </p>
                </div>

                {/* Likes on My Blogs */}
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Likes Received on Your Blogs
                  </h2>
                  {myBlogs.length > 0 ? (
                    <div className="space-y-3">
                      {myBlogs.map((blog) => (
                        <div
                          key={blog._id}
                          className="rounded-xl border border-slate-200/80 px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <Link
                            to={`/blog/${blog._id}`}
                            className="text-sm font-bold text-slate-900 hover:text-[#5B3DF5] truncate"
                          >
                            {blog.title}
                          </Link>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold shrink-0">
                            <svg
                              className="w-4 h-4 text-rose-500 shrink-0"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path d="M12 20.5s-7.5-4.35-9.5-9.15C1.15 8.1 3.15 4.5 6.85 4.5c2.05 0 3.7 1.1 5.15 2.75C13.45 5.6 15.1 4.5 17.15 4.5c3.7 0 5.7 3.6 4.35 6.85-2 4.8-9.5 9.15-9.5 9.15z" />
                            </svg>
                            <span className="tabular-nums leading-none">{blog.likes?.length || 0}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">No published blogs yet.</p>
                  )}
                </div>

                {/* Blogs You Liked */}
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Blogs You Liked ({likedBlogs.length})
                  </h2>
                  {likedBlogs.length > 0 ? (
                    <div className="space-y-4">
                      {likedBlogs.map((blog) => (
                        <BlogRowCard key={blog._id} blog={blog} />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">
                      You haven&apos;t liked any blogs yet.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: COMMENTS */}
            {activeTab === 'comments' && (
              <div className="space-y-5 animate-fade-up">
                <div>
                  <h1 className="font-dashboard text-2xl sm:text-3xl font-extrabold text-slate-950">
                    Comments ({stats.totalComments})
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">
                    All comments readers left on your blogs.
                  </p>
                </div>

                {receivedComments.length > 0 ? (
                  <div className="space-y-3.5">
                    {receivedComments.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-indigo-100 bg-[#FAF9FF] p-4 flex items-start gap-3"
                      >
                        {item.commenter?.avatar ? (
                          <img
                            src={item.commenter.avatar}
                            alt={item.commenter.name}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <span
                            className={`w-9 h-9 rounded-full ${getUserAvatarColor(item.commenter)} text-white text-xs font-bold flex items-center justify-center uppercase shrink-0`}
                          >
                            {item.commenter?.name?.charAt(0) || 'U'}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-bold text-slate-900">
                              {item.commenter?.name || 'BlogSphere User'}
                            </p>
                            <span className="text-xs text-slate-400">
                              {formatDate(item.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-slate-700">{item.text}</p>
                          <Link
                            to={`/blog/${item.blogId}`}
                            className="mt-2 inline-block text-xs font-semibold text-[#5B3DF5] hover:underline"
                          >
                            On: {item.blogTitle} →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-indigo-200 bg-[#F9F8FF] p-8 text-center">
                    <p className="text-sm text-slate-600">
                      No comments received on your blogs yet.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: SAVED */}
            {activeTab === 'saved' && (
              <div className="space-y-5 animate-fade-up">
                <h1 className="font-dashboard text-2xl sm:text-3xl font-extrabold text-slate-950">
                  Saved Blogs ({savedBlogs.length})
                </h1>

                {savedBlogs.length > 0 ? (
                  <div className="space-y-4">
                    {savedBlogs.map((blog) => (
                      <BlogRowCard key={blog._id} blog={blog} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-indigo-200 bg-[#F9F8FF] p-8 text-center">
                    <p className="text-sm text-slate-600">
                      No saved blogs yet. Click Save on any blog to bookmark it here.
                    </p>
                    <Link
                      to="/explore"
                      className="mt-3 inline-block px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] rounded-full"
                    >
                      Explore Blogs
                    </Link>
                  </div>
                )}
              </div>
            )}
          </main>
      </div>
    </div>
  )
}

export default Dashboard

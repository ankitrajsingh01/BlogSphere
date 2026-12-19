import React, { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import DOMPurify from 'dompurify'
import Navbar from '../components/Navbar'
import BackButton from '../components/BackButton'
import ViewAllButton from '../components/ViewAllButton'
import BlogCard from '../components/BlogCard'
import BlogLike from '../components/BlogLike'
import BlogSave from '../components/BlogSave'
import BlogShare from '../components/BlogShare'
import BlogComments from '../components/BlogComments'
import Loader from '../components/loader'
import { API_BASE_URL } from '../api/axios'
import { formatRelativeDate, calculateReadTime } from '../utils/date'
import { getUserAvatarColor } from '../utils/avatarColor'
import {
  addBlogComment,
  deleteBlogPost,
  fetchBlogById,
  fetchBlogs,
  fetchMyDashboard,
  getStoredUser,
  toggleLikeBlogPost,
  toggleSaveBlogPost,
} from '../utils/api'

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i

const formatBytes = (bytes = 0) => {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const Blog = () => {
  const { id } = useParams()
  const [blogs, setBlogs] = useState([])
  const [remoteBlog, setRemoteBlog] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [likedIds, setLikedIds] = useState([])
  const [failedImageId, setFailedImageId] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [isPostingComment, setIsPostingComment] = useState(false)
  const [savedBlogIds, setSavedBlogIds] = useState([])
  const navigate = useNavigate()
  const location = useLocation()
  const backToExplore =
    typeof location.state?.backTo === 'string' &&
    (location.state.backTo.startsWith('/explore') || location.state.backTo.startsWith('/blog'))
      ? location.state.backTo
      : '/explore'
  const currentUser = getStoredUser()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    let active = true

    const loadData = async () => {
      try {
        const listPromise = fetchBlogs({ status: 'published' }).catch(() => [])
        const detailPromise =
          id && OBJECT_ID_REGEX.test(id)
            ? fetchBlogById(id).catch(() => null)
            : Promise.resolve(null)
        const dashboardPromise = currentUser
          ? fetchMyDashboard().catch(() => null)
          : Promise.resolve(null)

        const [apiBlogs, fetchedDetail, dashboardData] = await Promise.all([
          listPromise,
          detailPromise,
          dashboardPromise,
        ])

        if (!active) return
        setBlogs(Array.isArray(apiBlogs) ? apiBlogs : [])
        setRemoteBlog(fetchedDetail)
        if (dashboardData?.savedBlogs) {
          setSavedBlogIds(dashboardData.savedBlogs.map((item) => String(item._id || item)))
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadData()
    return () => {
      active = false
    }
  }, [id])

  const selectedBlog = useMemo(() => {
    if (!id) return null
    if (remoteBlog && String(remoteBlog._id) === id) return remoteBlog
    return (
      blogs.find((item) => String(item._id || item.id) === id) || null
    )
  }, [id, blogs, remoteBlog])

  const relatedBlogs = useMemo(
    () => blogs.filter((item) => String(item._id || item.id) !== id).slice(0, 3),
    [id, blogs]
  )

  const handleToggleLike = async (blogId) => {
    const isMongoId = OBJECT_ID_REGEX.test(String(blogId))
    if (!isMongoId) {
      setLikedIds((prev) =>
        prev.includes(blogId) ? prev.filter((item) => item !== blogId) : [...prev, blogId]
      )
      return
    }

    if (!currentUser) {
      toast.error('Please login to like this blog.')
      return
    }

    try {
      const res = await toggleLikeBlogPost(blogId)
      if (remoteBlog && String(remoteBlog._id) === String(blogId)) {
        setRemoteBlog((prev) => (prev ? { ...prev, likes: res.likes } : prev))
      }
      setBlogs((prev) =>
        prev.map((item) =>
          String(item._id) === String(blogId) ? { ...item, likes: res.likes } : item
        )
      )
    } catch (err) {
      toast.error(err.message || 'Failed to update like.')
    }
  }

  const handleToggleSave = async (blogId) => {
    if (!currentUser) {
      toast.error('Please login to save blogs.')
      return
    }
    try {
      const res = await toggleSaveBlogPost(blogId)
      const nextSaved = res.savedBlogs?.map(String) || []
      setSavedBlogIds(nextSaved)
      toast.success(
        nextSaved.includes(String(blogId))
          ? 'Blog saved to your list!'
          : 'Removed from saved blogs.'
      )
    } catch (err) {
      toast.error(err.message || 'Failed to save blog.')
    }
  }

  const handleCommentSubmit = async (e) => {
    e.preventDefault()
    if (!selectedBlog?._id) return
    if (!currentUser) {
      toast.error('Please login to post a comment.')
      return
    }
    if (!commentText.trim()) {
      toast.error('Please write a comment before posting.')
      return
    }

    try {
      setIsPostingComment(true)
      const res = await addBlogComment(selectedBlog._id, commentText.trim())
      setCommentText('')
      setRemoteBlog((prev) =>
        prev
          ? { ...prev, comments: [res.comment, ...(prev.comments || [])] }
          : prev
      )
      toast.success('Comment posted!')
    } catch (err) {
      toast.error(err.message || 'Failed to post comment.')
    } finally {
      setIsPostingComment(false)
    }
  }

  const handleDeleteBlog = async () => {
    if (!selectedBlog?._id) return
    try {
      setIsDeleting(true)
      await deleteBlogPost(selectedBlog._id)
      toast.success('Blog deleted successfully!')
      navigate('/explore')
    } catch (err) {
      toast.error(err.message || 'Failed to delete blog.')
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white text-slate-900">
        <Navbar />
        <Loader fullScreen text="Loading blog..." />
      </div>
    )
  }

  if (id) {
    if (!selectedBlog) {
      return (
        <div className="min-h-screen bg-white text-slate-900">
          <Navbar />
          <main className="max-w-xl mx-auto px-5 sm:px-8 py-24 text-center animate-fade-up">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#5B3DF5] mb-5">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 9.5h.01M14.5 9.5h.01M9 15.5c1.5-1 4.5-1 6 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900">Blog Not Found</h1>
            <p className="mt-2.5 text-slate-600">
              This blog post does not exist or may have been removed.
            </p>
            <BackButton to="/" label="Back to Home" variant="primary" className="mt-6" />
          </main>
        </div>
      )
    }

    const blogKey = selectedBlog._id || selectedBlog.id
    const isMongoBlog = Boolean(selectedBlog._id)
    const isLiked = isMongoBlog
      ? Boolean(
          currentUser?.id &&
            (selectedBlog.likes || []).some((uid) => String(uid) === String(currentUser.id))
        )
      : likedIds.includes(blogKey)
    const likesCount = isMongoBlog
      ? selectedBlog.likes?.length || 0
      : (selectedBlog.likes || 0) + (isLiked ? 1 : 0)
    const isSaved = isMongoBlog && savedBlogIds.includes(String(selectedBlog._id))
    const imgFailed = !selectedBlog.image || failedImageId === blogKey
    const authorName =
      typeof selectedBlog.author === 'object'
        ? selectedBlog.author?.name || 'BlogSphere Author'
        : selectedBlog.author
    const authorAvatar =
      typeof selectedBlog.author === 'object'
        ? selectedBlog.author?.avatar || ''
        : selectedBlog.avatar || ''
    const authorId =
      typeof selectedBlog.author === 'object' ? selectedBlog.author?._id : null
    const isOwner = Boolean(currentUser?.id && authorId && currentUser.id === authorId)
    const commentsList = Array.isArray(selectedBlog.comments) ? selectedBlog.comments : []
    const commentsCount = Array.isArray(selectedBlog.comments)
      ? selectedBlog.comments.length
      : Number(selectedBlog.comments) || 0
    const formattedDate = selectedBlog.createdAt
      ? new Date(selectedBlog.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : ''
    const relativeTime =
      selectedBlog.timeAgo || formatRelativeDate(selectedBlog.createdAt)

    const handleScrollToComments = () => {
      document.getElementById('blog-comments')?.scrollIntoView({ behavior: 'smooth' })
    }

    return (
      <div className="min-h-screen bg-[#F8F8FC] text-slate-900">
        <Navbar />

        <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-10 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <BackButton to={backToExplore} label="Back to Explore" />

            {isOwner && (
              <div className="flex items-center gap-2.5">
                <Link
                  to={`/edit-blog/${selectedBlog._id}`}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold text-[#5B3DF5] bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 transition-colors"
                >
                  Edit Blog
                </Link>
                <button
                  type="button"
                  onClick={handleDeleteBlog}
                  disabled={isDeleting}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Left Main Article Column */}
            <article className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-8">
              {/* Cover Image with Author Overlay on top */}
              <div className="relative rounded-2xl overflow-hidden bg-slate-100 h-60 sm:h-96 shadow-xs">
                {!imgFailed ? (
                  <img
                    src={selectedBlog.image}
                    alt={selectedBlog.title}
                    onError={() => setFailedImageId(blogKey)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className={`w-full h-full bg-gradient-to-br ${
                      selectedBlog.fallbackGradient || 'from-indigo-600 via-purple-600 to-indigo-800'
                    } flex items-center justify-center`}
                  >
                    <span className="text-white font-semibold text-lg px-6 text-center">
                      {selectedBlog.title}
                    </span>
                  </div>
                )}

                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-slate-950/50 to-transparent"
                  aria-hidden="true"
                />

                {/* User name & avatar displayed over the cover image */}
                <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 z-10">
                  <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/95 border border-white/80 shadow-md">
                    {authorAvatar ? (
                      <img
                        src={authorAvatar}
                        alt={authorName}
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 rounded-full object-cover ring-1 ring-indigo-200"
                      />
                    ) : (
                      <span
                        className={`w-7 h-7 rounded-full ${getUserAvatarColor(
                          typeof selectedBlog.author === 'object' ? selectedBlog.author : authorName
                        )} text-white text-xs font-bold flex items-center justify-center uppercase`}
                      >
                        {authorName.charAt(0) || 'B'}
                      </span>
                    )}
                    <div className="leading-tight pr-1">
                      <p className="text-xs font-bold text-slate-900">{authorName}</p>
                      <p className="text-[10px] font-medium text-slate-500">Author</p>
                    </div>
                  </div>

                  {selectedBlog.category && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/95 text-[#5B3DF5] shadow-md border border-white/80">
                      {selectedBlog.category}
                    </span>
                  )}
                </div>
              </div>

              <h1 className="mt-6 text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 leading-tight">
                {selectedBlog.title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
                <span>
                  By <strong className="font-semibold text-slate-800">{authorName}</strong>
                </span>
                {(formattedDate || relativeTime) && (
                  <>
                    <span aria-hidden="true">•</span>
                    <span>
                      {formattedDate}
                      {formattedDate && relativeTime && (
                        <span className="ml-1.5 text-slate-400">({relativeTime})</span>
                      )}
                      {!formattedDate && relativeTime}
                    </span>
                  </>
                )}
                <span aria-hidden="true">•</span>
                <span>{selectedBlog.readTime || calculateReadTime(selectedBlog)}</span>
              </div>

              {/* Engagement Action Bar */}
              <div className="mt-5 py-3.5 border-y border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-5">
                  <BlogLike
                    variant="stat"
                    isLiked={isLiked}
                    count={likesCount}
                    onToggle={() => handleToggleLike(blogKey)}
                  />

                  <button
                    type="button"
                    onClick={handleScrollToComments}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#5B3DF5] transition-colors cursor-pointer"
                  >
                    <svg
                      className="w-4 h-4 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                      />
                    </svg>
                    <span>{commentsCount}</span>
                  </button>

                  <BlogShare
                    variant="inline"
                    title={selectedBlog.title}
                    summary={selectedBlog.summary}
                  />
                </div>

                <div className="flex items-center gap-2.5">
                  {isMongoBlog && (
                    <BlogSave
                      isSaved={isSaved}
                      onToggle={() => handleToggleSave(selectedBlog._id)}
                    />
                  )}

                  <BlogLike
                    variant="button"
                    isLiked={isLiked}
                    count={likesCount}
                    onToggle={() => handleToggleLike(blogKey)}
                  />
                </div>
              </div>

              <p className="mt-6 text-base sm:text-lg font-medium text-slate-700 leading-relaxed">
                {selectedBlog.summary}
              </p>

              <div className="mt-5 blog-rich-content text-base leading-relaxed">
                {(selectedBlog.content || []).map((para, idx) =>
                  /<[a-z][\s\S]*>/i.test(para) ? (
                    <div
                      key={idx}
                      dangerouslySetInnerHTML={{
                        __html: DOMPurify.sanitize(para, {
                          ADD_ATTR: ['style', 'data-indent'],
                        }),
                      }}
                    />
                  ) : (
                    <p key={idx}>{para}</p>
                  )
                )}
              </div>

              {/* Additional Uploaded Images Gallery */}
              {selectedBlog.images?.length > 0 && (
                <section className="mt-10">
                  <h2 className="text-lg font-bold text-slate-900 mb-4">Gallery Images</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedBlog.images.map((img) => (
                      <a
                        key={img.publicId || img.url}
                        href={img.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 hover:shadow-md transition-shadow"
                      >
                        <img
                          src={img.url}
                          alt={img.originalName || selectedBlog.title}
                          className="w-full h-56 object-cover"
                        />
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* Downloadable PDF Attachments */}
              {selectedBlog.attachments?.length > 0 && (
                <section className="mt-10 p-5 rounded-2xl bg-[#F8F7FF] border border-indigo-100">
                  <h2 className="text-base font-bold text-slate-900 mb-3">
                    Attachments (PDF)
                  </h2>
                  <ul className="space-y-2.5">
                    {selectedBlog.attachments.map((att, idx) => {
                      const viewUrl = isMongoBlog
                        ? `${API_BASE_URL}/api/blogs/${selectedBlog._id}/attachments/${idx}`
                        : att.url
                      const downloadUrl = isMongoBlog
                        ? `${API_BASE_URL}/api/blogs/${selectedBlog._id}/attachments/${idx}?download=1`
                        : att.url

                      return (
                        <li
                          key={att.publicId || att.url}
                          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white border border-indigo-100"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800 truncate">
                              {att.originalName || 'Attachment.pdf'}
                            </p>
                            {att.size > 0 && (
                              <p className="text-xs text-slate-500">{formatBytes(att.size)}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={viewUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#5B3DF5] bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 transition-all"
                            >
                              <svg
                                className="w-3.5 h-3.5 shrink-0"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                aria-hidden="true"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M2.25 12s3.75-6.75 9.75-6.75S21.75 12 21.75 12s-3.75 6.75-9.75 6.75S2.25 12 2.25 12z"
                                />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                              <span>Preview</span>
                            </a>
                            <a
                              href={downloadUrl}
                              download={att.originalName}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] hover:shadow-sm transition-all"
                            >
                              <svg
                                className="w-3.5 h-3.5 shrink-0"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                aria-hidden="true"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M12 4v11m0 0-4-4m4 4 4-4M4 17.5v1a1.5 1.5 0 0 0 1.5 1.5h13a1.5 1.5 0 0 0 1.5-1.5v-1"
                                />
                              </svg>
                              <span>Download</span>
                            </a>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              )}
            </article>

            {/* Right Sidebar: Share + Comments */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              <BlogShare
                variant="card"
                title={selectedBlog.title}
                summary={selectedBlog.summary}
              />

              <BlogComments
                comments={commentsList}
                commentText={commentText}
                onCommentTextChange={setCommentText}
                onSubmit={handleCommentSubmit}
                isPosting={isPostingComment}
                currentUser={currentUser}
                isMongoBlog={isMongoBlog}
              />
            </aside>
          </div>

          {/* More Blogs */}
          {relatedBlogs.length > 0 && (
            <section className="mt-12 pt-10 border-t border-slate-200/80">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">More Blogs</h2>
                <ViewAllButton to="/explore" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {relatedBlogs.map((blog, idx) => (
                  <BlogCard
                    key={blog._id || blog.id}
                    blog={blog}
                    index={idx}
                  />
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />
      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Explore Blogs</h1>
            <p className="mt-1.5 text-slate-600">
              Discover stories, insights, and articles from the BlogSphere community.
            </p>
          </div>
          <BackButton to="/" label="Back to Home" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog, idx) => (
            <BlogCard
              key={blog._id || blog.id}
              blog={blog}
              index={idx}
            />
          ))}
        </div>
      </main>
    </div>
  )
}

export default Blog

import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { formatRelativeDate } from '../utils/date'
import { getUserAvatarColor } from '../utils/avatarColor'

const STAGGER_DELAYS = [
  'delay-100',
  'delay-200',
  'delay-300',
  'delay-400',
  'delay-500',
  'delay-600',
]

const BlogCard = ({
  blog,
  index = 0,
  showCategoryBadge = false,
}) => {
  const [failedImgUrl, setFailedImgUrl] = useState(null)
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null)
  const location = useLocation()
  const linkState =
    location.pathname === '/explore' || location.pathname === '/blog'
      ? { backTo: `${location.pathname}${location.search}` }
      : undefined

  const blogId = blog._id || blog.id
  const authorName =
    typeof blog.author === 'object' ? blog.author?.name || 'BlogSphere Author' : blog.author
  const authorAvatar =
    typeof blog.author === 'object' ? blog.author?.avatar || '' : blog.avatar || ''
  const initials =
    blog.initials ||
    authorName
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() ||
    'BS'
  const timeLabel = blog.timeAgo || formatRelativeDate(blog.createdAt) || 'Recently'

  const imgFailed = !blog.image || failedImgUrl === blog.image
  const avatarFailed = !authorAvatar || failedAvatarUrl === authorAvatar

  return (
    <article
      className={`group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1.5 transition-all duration-300 overflow-hidden animate-fade-up ${
        STAGGER_DELAYS[index % STAGGER_DELAYS.length]
      }`}
    >
      <Link
        to={`/blog/${blogId}`}
        state={linkState}
        className="block relative h-44 w-full overflow-hidden bg-slate-100"
      >
        {!imgFailed ? (
          <img
            src={blog.image}
            alt={blog.title}
            onError={() => setFailedImgUrl(blog.image)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${
              blog.fallbackGradient || 'from-indigo-600 via-purple-600 to-indigo-800'
            } flex items-center justify-center px-4 text-center`}
          >
            <span className="text-white/90 font-semibold text-sm tracking-wide">
              {blog.title}
            </span>
          </div>
        )}

        {showCategoryBadge && blog.category && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-[#5B3DF5] shadow-xs">
            {blog.category}
          </span>
        )}
      </Link>

      <div className="p-4.5">
        <div className="min-w-0">
          <Link to={`/blog/${blogId}`} state={linkState}>
            <h3 className="text-[17px] font-bold text-slate-900 group-hover:text-[#5B3DF5] transition-colors truncate">
              {blog.title}
            </h3>
          </Link>

          <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-500">
            {!avatarFailed ? (
              <img
                src={authorAvatar}
                alt={authorName}
                referrerPolicy="no-referrer"
                onError={() => setFailedAvatarUrl(authorAvatar)}
                className="w-6 h-6 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
              />
            ) : (
              <span
                className={`w-6 h-6 rounded-full ${
                  blog.avatarBg ||
                  getUserAvatarColor(typeof blog.author === 'object' ? blog.author : authorName)
                } text-white text-[10px] font-semibold flex items-center justify-center shrink-0`}
              >
                {initials}
              </span>
            )}
            <span className="truncate font-medium text-slate-600">{authorName}</span>
            <span aria-hidden="true">•</span>
            <span className="shrink-0">{timeLabel}</span>
          </div>
        </div>
      </div>
    </article>
  )
}

export default BlogCard

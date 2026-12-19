import React, { useMemo, useState } from 'react'
import CustomSelect from './CustomSelect'
import { getUserAvatarColor } from '../utils/avatarColor'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
]

/**
 * Comments panel with Newest/Oldest sorting and comment submission form.
 */
const BlogComments = ({
  comments = [],
  commentText = '',
  onCommentTextChange,
  onSubmit,
  isPosting = false,
  currentUser,
  isMongoBlog = true,
  sectionId = 'blog-comments',
}) => {
  const [sortBy, setSortBy] = useState('newest')

  const sortedComments = useMemo(() => {
    const list = [...comments]
    list.sort((a, b) => {
      const timeA = new Date(a.createdAt || 0).getTime()
      const timeB = new Date(b.createdAt || 0).getTime()
      return sortBy === 'oldest' ? timeA - timeB : timeB - timeA
    })
    return list
  }, [comments, sortBy])

  return (
    <section
      id={sectionId}
      className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5"
    >
      <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
        <h2 className="text-base font-bold text-slate-900">
          Comments ({comments.length})
        </h2>

        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <span>Sort by:</span>
          <CustomSelect
            value={sortBy}
            onChange={setSortBy}
            options={SORT_OPTIONS}
            compact
          />
        </div>
      </div>

      {isMongoBlog ? (
        <form onSubmit={onSubmit} className="mt-4 space-y-2.5">
          <textarea
            rows={3}
            value={commentText}
            onChange={(e) => onCommentTextChange(e.target.value)}
            disabled={isPosting}
            placeholder={
              currentUser
                ? 'Write a thoughtful comment...'
                : 'Login to write a comment...'
            }
            className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl resize-none focus:outline-none focus:bg-white focus:border-[#5B3DF5] focus:ring-2 focus:ring-[#5B3DF5]/15"
          />
          <button
            type="submit"
            disabled={isPosting}
            className="w-full py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer disabled:opacity-60"
          >
            {isPosting ? 'Posting...' : 'Post Comment'}
          </button>
        </form>
      ) : (
        <p className="mt-4 text-xs text-slate-500 bg-slate-50 border border-slate-200/70 rounded-xl px-3.5 py-2.5">
          Comments are enabled on published community posts.
        </p>
      )}

      <div className="mt-5 space-y-3 max-h-[420px] overflow-y-auto pr-0.5" data-lenis-prevent>
        {sortedComments.length > 0 ? (
          sortedComments.map((comment) => (
            <div
              key={comment._id || `${comment.createdAt}-${comment.text}`}
              className="p-3.5 rounded-xl bg-[#F8F7FF] border border-indigo-100/80 flex items-start gap-3"
            >
              {comment.author?.avatar ? (
                <img
                  src={comment.author.avatar}
                  alt={comment.author.name}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                />
              ) : (
                <span
                  className={`w-8 h-8 rounded-full ${getUserAvatarColor(comment.author)} text-white text-xs font-bold flex items-center justify-center uppercase shrink-0`}
                >
                  {comment.author?.name?.charAt(0) || 'U'}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {comment.author?.name || 'BlogSphere Reader'}
                  </p>
                  {comment.createdAt && (
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {new Date(comment.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed break-words">
                  {comment.text}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-xs sm:text-sm text-slate-500 text-center py-4">
            No comments yet. Be the first to share your thoughts!
          </p>
        )}
      </div>
    </section>
  )
}

export default BlogComments

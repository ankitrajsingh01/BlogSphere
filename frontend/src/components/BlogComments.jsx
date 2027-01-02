import React, { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { Spinner } from './loader'
import { getUserAvatarColor } from '../utils/avatarColor'
import { formatRelativeDate } from '../utils/date'
import {
  addBlogComment,
  deleteBlogComment,
  toggleLikeComment,
  updateBlogComment,
} from '../utils/api'

const MAX_COMMENT_LENGTH = 2000

const ThumbUpIcon = ({ filled }) => (
  <svg
    className="w-4 h-4 shrink-0"
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth={filled ? '1.5' : '1.8'}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3Zm3 9h7.15a2 2 0 0 0 1.94-1.52l1.38-5.5A2 2 0 0 0 18.53 10H14V5.62A2.62 2.62 0 0 0 11.38 3a.75.75 0 0 0-.69.46L7 11v9Z"
    />
  </svg>
)

const ChevronIcon = ({ direction = 'down' }) => (
  <svg
    className={`w-4 h-4 shrink-0 transition-transform ${
      direction === 'up' ? 'rotate-180' : ''
    }`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
  </svg>
)

const UserAvatar = ({ user, sizeClass = 'w-10 h-10 text-sm' }) => {
  const [failedUrl, setFailedUrl] = useState(null)

  if (!user) {
    return (
      <span
        className={`${sizeClass} rounded-full bg-slate-200 text-slate-500 flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <svg className="w-4/6 h-4/6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-3.86 0-7 2.02-7 4.5V20h14v-1.5c0-2.48-3.14-4.5-7-4.5Z" />
        </svg>
      </span>
    )
  }

  const avatarFailed = !user.avatar || failedUrl === user.avatar
  if (!avatarFailed) {
    return (
      <img
        src={user.avatar}
        alt={user.name || 'User'}
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(user.avatar)}
        className={`${sizeClass} rounded-full object-cover ring-1 ring-slate-200 shrink-0`}
      />
    )
  }

  return (
    <span
      className={`${sizeClass} rounded-full ${getUserAvatarColor(
        user
      )} text-white font-bold flex items-center justify-center uppercase shrink-0`}
    >
      {user.name?.charAt(0) || 'U'}
    </span>
  )
}

const CommentComposer = ({
  user,
  showAvatar = true,
  avatarSizeClass = 'w-10 h-10 text-sm',
  initialText = '',
  requireChangeFrom = null,
  placeholder = 'Add a comment...',
  submitLabel = 'Comment',
  autoFocus = false,
  showActionsInitially = false,
  isSubmitting = false,
  onSubmit,
  onCancel,
  onRequireAuth,
}) => {
  const [text, setText] = useState(initialText)
  const [isFocused, setIsFocused] = useState(showActionsInitially)
  const textareaRef = useRef(null)
  const submittingRef = useRef(false)

  const syncHeight = () => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }

  useEffect(() => {
    syncHeight()
    if (autoFocus && textareaRef.current) {
      const el = textareaRef.current
      el.focus()
      el.setSelectionRange(el.value.length, el.value.length)
    }
  }, [autoFocus])

  const trimmed = text.trim()
  const unchanged =
    requireChangeFrom !== null && trimmed === String(requireChangeFrom).trim()
  const canSubmit = Boolean(trimmed) && !unchanged && !isSubmitting
  const showActions = showActionsInitially || isFocused || Boolean(text)

  const handleSubmit = async (e) => {
    e?.preventDefault()
    if (!user) {
      onRequireAuth?.()
      return
    }
    if (!canSubmit || submittingRef.current) return
    submittingRef.current = true
    try {
      const ok = await onSubmit(trimmed)
      if (ok !== false && !showActionsInitially) {
        setText('')
        setIsFocused(false)
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto'
        }
      }
    } finally {
      submittingRef.current = false
    }
  }

  const handleCancel = () => {
    setText('')
    setIsFocused(false)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.blur()
    }
    onCancel?.()
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-start gap-3">
      {showAvatar && <UserAvatar user={user} sizeClass={avatarSizeClass} />}

      <div className="flex-1 min-w-0">
        <div className="relative">
          <textarea
            ref={textareaRef}
            rows={1}
            maxLength={MAX_COMMENT_LENGTH}
            value={text}
            disabled={isSubmitting}
            readOnly={!user}
            placeholder={placeholder}
            onFocus={() => {
              if (!user) {
                textareaRef.current?.blur()
                onRequireAuth?.()
                return
              }
              setIsFocused(true)
            }}
            onClick={() => {
              if (!user) onRequireAuth?.()
            }}
            onChange={(e) => {
              setText(e.target.value)
              syncHeight()
            }}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault()
                handleSubmit()
              } else if (e.key === 'Escape' && showActions) {
                e.preventDefault()
                handleCancel()
              }
            }}
            className="block w-full py-1.5 text-sm text-slate-900 placeholder:text-slate-500 bg-transparent resize-none overflow-hidden focus:outline-none leading-relaxed"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 bottom-0 h-px bg-slate-300"
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-0 right-0 bottom-0 h-[2px] bg-[#5B3DF5] transition-transform duration-200 origin-center ${
              isFocused ? 'scale-x-100' : 'scale-x-0'
            }`}
          />
        </div>

        {showActions && (
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400">
              {text.length > MAX_COMMENT_LENGTH - 300
                ? `${text.length}/${MAX_COMMENT_LENGTH}`
                : ''}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSubmitting}
                className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                aria-label={isSubmitting ? 'Submitting' : undefined}
                className={`inline-flex items-center justify-center min-w-[84px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                  isSubmitting
                    ? 'bg-[#5B3DF5]/85 text-white cursor-default'
                    : canSubmit
                      ? 'bg-[#5B3DF5] text-white hover:bg-[#4F46E5] shadow-2xs cursor-pointer'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? <Spinner className="size-4 text-white" /> : submitLabel}
              </button>
            </div>
          </div>
        )}
      </div>
    </form>
  )
}

const groupRepliesTwoLevel = (replies = []) => {
  const level1 = []
  const map = new Map()
  const level2 = []

  for (const rep of replies) {
    if (!rep.replyToComment) {
      const node = { ...rep, subReplies: [] }
      level1.push(node)
      map.set(String(rep._id), node)
    } else {
      level2.push(rep)
    }
  }

  for (const sub of level2) {
    const parentReply = map.get(String(sub.replyToComment))
    if (parentReply) {
      parentReply.subReplies.push(sub)
    } else {
      level1.push({ ...sub, subReplies: [] })
    }
  }

  return level1
}

const CommentRow = ({
  comment,
  isReply = false,
  hasSubReplies = false,
  blogAuthorId,
  currentUser,
  isEditing = false,
  isReplying = false,
  isConfirmingDelete = false,
  isDeleting = false,
  replyPrefill = '',
  isSavingEdit = false,
  isSubmittingReply = false,
  onToggleLike,
  onStartReply,
  onCancelReply,
  onSubmitReply,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
  onRequireAuth,
}) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [textExpanded, setTextExpanded] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return undefined
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [menuOpen])

  const authorId = comment.author?._id || comment.author?.id
  const authorName = comment.author?.name || 'BlogSphere Reader'
  const isOwner = Boolean(
    currentUser?.id && authorId && String(authorId) === String(currentUser.id)
  )
  const isBlogAuthor = Boolean(
    blogAuthorId && authorId && String(authorId) === String(blogAuthorId)
  )

  const likes = Array.isArray(comment.likes) ? comment.likes : []
  const isLiked = Boolean(
    currentUser?.id && likes.some((uid) => String(uid) === String(currentUser.id))
  )

  const isLongText =
    comment.text.length > 260 || comment.text.split('\n').length > 4

  return (
    <div className="group/comment flex items-start gap-2.5 sm:gap-3">
      <UserAvatar
        user={comment.author}
        sizeClass={
          isReply ? 'w-6 h-6 text-[10px]' : 'w-8 h-8 sm:w-10 sm:h-10 text-xs sm:text-sm'
        }
      />

      <div className="flex-1 min-w-0">
        {/* Author, timestamp & three-dot menu */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 min-w-0">
            {isBlogAuthor ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800 text-white text-xs font-semibold">
                <span className="truncate max-w-[160px]">{authorName}</span>
                <svg
                  className="w-3 h-3 text-indigo-300 shrink-0"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-label="Author"
                >
                  <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.9-4.9 1.4 1.4-6.3 6.3Z" />
                </svg>
              </span>
            ) : (
              <span className="text-[13px] font-semibold text-slate-900 truncate max-w-[200px]">
                {authorName}
              </span>
            )}

            <span className="text-xs text-slate-500">
              {formatRelativeDate(comment.createdAt) || 'Just now'}
            </span>

            {comment.isEdited && (
              <span className="text-xs text-slate-400">(edited)</span>
            )}
          </div>

          {isOwner && !isEditing && (
            <div ref={menuRef} className="relative shrink-0 -mr-1.5 -mt-1">
              <button
                type="button"
                aria-label="Comment actions"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer ${
                  menuOpen
                    ? 'opacity-100 bg-slate-100 text-slate-900'
                    : 'opacity-100 sm:opacity-0 sm:group-hover/comment:opacity-100 focus:opacity-100'
                }`}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <circle cx="12" cy="5" r="1.75" />
                  <circle cx="12" cy="12" r="1.75" />
                  <circle cx="12" cy="19" r="1.75" />
                </svg>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-1 w-32 bg-white rounded-xl border border-slate-200 shadow-lg py-1 z-30"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      onStartEdit(comment)
                    }}
                    className="w-full px-3 py-2 text-left text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-2.5 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 3.487a2.1 2.1 0 1 1 2.97 2.97L7.5 18.79l-4 1 1-4L16.862 3.487Z" />
                    </svg>
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      onRequestDelete(comment)
                    }}
                    className="w-full px-3 py-2 text-left text-xs sm:text-sm font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V6h12Z" />
                    </svg>
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Text or inline edit composer */}
        {isEditing ? (
          <div className="mt-1.5">
            <CommentComposer
              user={currentUser}
              showAvatar={false}
              initialText={comment.text}
              requireChangeFrom={comment.text}
              placeholder="Edit your comment..."
              submitLabel="Save"
              autoFocus
              showActionsInitially
              isSubmitting={isSavingEdit}
              onSubmit={(nextText) => onSaveEdit(comment._id, nextText)}
              onCancel={onCancelEdit}
              onRequireAuth={onRequireAuth}
            />
          </div>
        ) : (
          <div className="mt-0.5">
            <p
              className={`text-sm text-slate-800 leading-relaxed whitespace-pre-wrap break-words ${
                isLongText && !textExpanded ? 'line-clamp-4' : ''
              }`}
            >
              {comment.text}
            </p>
            {isLongText && (
              <button
                type="button"
                onClick={() => setTextExpanded((prev) => !prev)}
                className="mt-0.5 text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                {textExpanded ? 'Show less' : 'Read more'}
              </button>
            )}
          </div>
        )}

        {/* Like + Reply action row OR inline delete confirm */}
        {!isEditing && isConfirmingDelete && (
          <div className="mt-2 inline-flex flex-wrap items-center gap-2 rounded-xl bg-rose-50/80 border border-rose-200/80 px-3 py-1.5">
            <span className="text-xs font-medium text-rose-800">
              {isReply
                ? hasSubReplies
                  ? 'Delete reply & its sub-replies?'
                  : 'Delete this reply?'
                : comment.replies?.length > 0
                  ? 'Delete comment & all replies?'
                  : 'Delete this comment?'}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={onCancelDelete}
                className="px-2.5 py-1 rounded-full text-xs font-semibold text-slate-700 hover:bg-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => onConfirmDelete(comment)}
                className="px-3 py-1 rounded-full text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 transition-colors cursor-pointer disabled:opacity-60"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        )}

        {!isEditing && !isConfirmingDelete && (
          <div className="mt-1 -ml-2 flex items-center gap-1">
            <div className="inline-flex items-center">
              <button
                type="button"
                onClick={() => onToggleLike(comment._id)}
                aria-pressed={isLiked}
                aria-label={isLiked ? 'Unlike' : 'Like'}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isLiked
                    ? 'text-[#5B3DF5] hover:bg-indigo-50 animate-heart-pop'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <ThumbUpIcon filled={isLiked} />
              </button>
              {likes.length > 0 && (
                <span
                  className={`text-xs font-medium tabular-nums mr-1.5 ${
                    isLiked ? 'text-[#5B3DF5]' : 'text-slate-600'
                  }`}
                >
                  {likes.length}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onStartReply(comment)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Reply
            </button>
          </div>
        )}

        {/* Inline reply input */}
        {isReplying && (
          <div className="mt-2.5">
            <CommentComposer
              user={currentUser}
              avatarSizeClass="w-6 h-6 text-[10px]"
              initialText={replyPrefill}
              placeholder="Add a reply..."
              submitLabel="Reply"
              autoFocus
              showActionsInitially
              isSubmitting={isSubmittingReply}
              onSubmit={onSubmitReply}
              onCancel={onCancelReply}
              onRequireAuth={onRequireAuth}
            />
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * YouTube-style comments and flat 1-level replies section.
 */
const BlogComments = ({
  blogId,
  blogAuthorId,
  comments = [],
  onCommentsChange,
  currentUser,
  isMongoBlog = true,
  sectionId = 'blog-comments',
}) => {
  const [sortBy, setSortBy] = useState('top')
  const [sortOpen, setSortOpen] = useState(false)
  const [isPostingComment, setIsPostingComment] = useState(false)
  const [replyTarget, setReplyTarget] = useState(null) // { targetId, parentId, prefill }
  const [isPostingReply, setIsPostingReply] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [isSavingEdit, setIsSavingEdit] = useState(false)
  const [expandedReplies, setExpandedReplies] = useState({})
  const [deleteTargetId, setDeleteTargetId] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const sortRef = useRef(null)

  useEffect(() => {
    if (!sortOpen) return undefined
    const handleOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false)
      }
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') setSortOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [sortOpen])

  useEffect(() => {
    if (!deleteTargetId) return undefined
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !isDeleting) setDeleteTargetId(null)
    }
    document.addEventListener('keydown', handleEsc)
    return () => document.removeEventListener('keydown', handleEsc)
  }, [deleteTargetId, isDeleting])

  const totalCommentsCount = useMemo(
    () =>
      comments.reduce(
        (sum, item) => sum + 1 + (Array.isArray(item.replies) ? item.replies.length : 0),
        0
      ),
    [comments]
  )

  const sortedComments = useMemo(() => {
    const list = [...comments]
    list.sort((a, b) => {
      if (sortBy === 'top') {
        const likesDiff = (b.likes?.length || 0) - (a.likes?.length || 0)
        if (likesDiff !== 0) return likesDiff
        const repliesDiff = (b.replies?.length || 0) - (a.replies?.length || 0)
        if (repliesDiff !== 0) return repliesDiff
      }
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    })
    return list
  }, [comments, sortBy])

  const promptLogin = (action = 'comment') => {
    toast.info(`Please login to ${action}.`, { toastId: `auth-${action}-prompt` })
  }

  const handleAddTopComment = async (text) => {
    if (!blogId) return false
    if (!currentUser) {
      promptLogin('post a comment')
      return false
    }
    try {
      setIsPostingComment(true)
      const res = await addBlogComment(blogId, text)
      const created = { ...res.comment, replies: res.comment.replies || [] }
      onCommentsChange?.((prev) => [created, ...prev])
      return true
    } catch (err) {
      toast.error(err.message || 'Failed to post comment.')
      return false
    } finally {
      setIsPostingComment(false)
    }
  }

  const handleStartReply = (targetComment) => {
    if (!currentUser) {
      promptLogin('reply')
      return
    }
    const isLevel2Target = Boolean(targetComment.replyToComment)
    const targetName = targetComment.author?.name?.trim()
    setEditingId(null)
    setDeleteTargetId(null)
    setReplyTarget({
      targetId: targetComment._id,
      prefill: isLevel2Target && targetName ? `@${targetName} ` : '',
    })
  }

  const handleSubmitReply = async (text) => {
    if (!blogId || !replyTarget?.targetId) return false
    try {
      setIsPostingReply(true)
      const res = await addBlogComment(blogId, text, replyTarget.targetId)
      const newReply = res.comment
      const rootParentId = String(newReply.parentComment)
      onCommentsChange?.((prev) =>
        prev.map((parent) =>
          String(parent._id) === rootParentId
            ? { ...parent, replies: [...(parent.replies || []), newReply] }
            : parent
        )
      )
      setExpandedReplies((prev) => ({ ...prev, [rootParentId]: true }))
      setReplyTarget(null)
      return true
    } catch (err) {
      toast.error(err.message || 'Failed to post reply.')
      return false
    } finally {
      setIsPostingReply(false)
    }
  }

  const handleSaveEdit = async (commentId, nextText) => {
    if (!blogId) return false
    try {
      setIsSavingEdit(true)
      const res = await updateBlogComment(blogId, commentId, nextText)
      const updated = res.comment
      onCommentsChange?.((prev) =>
        prev.map((parent) => {
          if (String(parent._id) === String(commentId)) {
            return { ...parent, text: updated.text, isEdited: updated.isEdited }
          }
          if (Array.isArray(parent.replies)) {
            return {
              ...parent,
              replies: parent.replies.map((rep) =>
                String(rep._id) === String(commentId)
                  ? { ...rep, text: updated.text, isEdited: updated.isEdited }
                  : rep
              ),
            }
          }
          return parent
        })
      )
      setEditingId(null)
      return true
    } catch (err) {
      toast.error(err.message || 'Failed to update comment.')
      return false
    } finally {
      setIsSavingEdit(false)
    }
  }

  const handleConfirmDelete = async (target) => {
    if (!blogId || !target) return
    try {
      setIsDeleting(true)
      const targetId = String(target._id)
      const res = await deleteBlogComment(blogId, targetId)
      const removedSet = new Set((res.deletedIds || [targetId]).map(String))
      onCommentsChange?.((prev) =>
        prev
          .filter((parent) => !removedSet.has(String(parent._id)))
          .map((parent) => ({
            ...parent,
            replies: (parent.replies || []).filter(
              (rep) => !removedSet.has(String(rep._id))
            ),
          }))
      )
      setDeleteTargetId(null)
      toast.success(target.parentComment ? 'Reply deleted' : 'Comment deleted')
    } catch (err) {
      toast.error(err.message || 'Failed to delete comment.')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleToggleLike = async (commentId) => {
    if (!blogId) return
    if (!currentUser?.id) {
      promptLogin('like comments')
      return
    }

    const userId = String(currentUser.id)
    const toggleIdInLikes = (list) => {
      const exists = list.some((uid) => String(uid) === userId)
      return exists ? list.filter((uid) => String(uid) !== userId) : [...list, userId]
    }

    const applyToTree = (source, resolver) =>
      source.map((parent) => {
        if (String(parent._id) === String(commentId)) {
          return { ...parent, likes: resolver(parent.likes || []) }
        }
        if (Array.isArray(parent.replies)) {
          return {
            ...parent,
            replies: parent.replies.map((rep) =>
              String(rep._id) === String(commentId)
                ? { ...rep, likes: resolver(rep.likes || []) }
                : rep
            ),
          }
        }
        return parent
      })

    // Optimistic toggle, then reconcile with server response
    onCommentsChange?.((prev) => applyToTree(prev, toggleIdInLikes))

    try {
      const res = await toggleLikeComment(blogId, commentId)
      onCommentsChange?.((prev) => applyToTree(prev, () => res.likes || []))
    } catch (err) {
      onCommentsChange?.((prev) => applyToTree(prev, toggleIdInLikes))
      toast.error(err.message || 'Failed to update like.')
    }
  }

  const toggleReplies = (parentId) => {
    setExpandedReplies((prev) => ({ ...prev, [parentId]: !prev[parentId] }))
  }

  const rowPropsFor = (item, { isReply = false, hasSubReplies = false } = {}) => ({
    comment: item,
    isReply,
    hasSubReplies,
    blogAuthorId,
    currentUser,
    isEditing: String(editingId) === String(item._id),
    isReplying: String(replyTarget?.targetId) === String(item._id),
    isConfirmingDelete: String(deleteTargetId) === String(item._id),
    isDeleting,
    replyPrefill: replyTarget?.prefill || '',
    isSavingEdit,
    isSubmittingReply: isPostingReply,
    onToggleLike: handleToggleLike,
    onStartReply: handleStartReply,
    onCancelReply: () => setReplyTarget(null),
    onSubmitReply: handleSubmitReply,
    onStartEdit: (target) => {
      setReplyTarget(null)
      setDeleteTargetId(null)
      setEditingId(target._id)
    },
    onCancelEdit: () => setEditingId(null),
    onSaveEdit: handleSaveEdit,
    onRequestDelete: (target) => {
      setReplyTarget(null)
      setEditingId(null)
      setDeleteTargetId(target._id)
    },
    onCancelDelete: () => setDeleteTargetId(null),
    onConfirmDelete: handleConfirmDelete,
    onRequireAuth: () => promptLogin(isReply ? 'reply' : 'comment'),
  })

  return (
    <section
      id={sectionId}
      className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-8"
    >
      {/* YouTube-style header: count + Sort by */}
      <div className="flex items-center gap-6 mb-6">
        <h2 className="text-lg sm:text-xl font-bold text-slate-950">
          {totalCommentsCount} {totalCommentsCount === 1 ? 'Comment' : 'Comments'}
        </h2>

        <div ref={sortRef} className="relative">
          <button
            type="button"
            onClick={() => setSortOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={sortOpen}
            className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <svg
              className="w-4 h-4 text-slate-700"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path strokeLinecap="round" d="M4 6h16M4 12h10M4 18h5" />
            </svg>
            <span>Sort by</span>
          </button>

          {sortOpen && (
            <div
              role="menu"
              className="absolute left-0 mt-1.5 w-40 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-30"
            >
              {[
                { value: 'top', label: 'Top comments' },
                { value: 'newest', label: 'Newest first' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={sortBy === opt.value}
                  onClick={() => {
                    setSortBy(opt.value)
                    setSortOpen(false)
                  }}
                  className={`w-full px-3.5 py-2 text-left text-xs sm:text-sm transition-colors cursor-pointer ${
                    sortBy === opt.value
                      ? 'bg-slate-100 font-semibold text-slate-950'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add comment composer */}
      {isMongoBlog ? (
        <div className="mb-7">
          <CommentComposer
            user={currentUser}
            avatarSizeClass="w-8 h-8 sm:w-10 sm:h-10 text-xs sm:text-sm"
            placeholder="Add a comment..."
            submitLabel="Comment"
            isSubmitting={isPostingComment}
            onSubmit={handleAddTopComment}
            onRequireAuth={() => promptLogin('post a comment')}
          />
        </div>
      ) : (
        <p className="mb-6 text-xs sm:text-sm text-slate-500 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3">
          Comments are enabled on published community posts.
        </p>
      )}

      {/* Comment threads */}
      {sortedComments.length > 0 ? (
        <div className="space-y-4">
          {sortedComments.map((comment) => {
            const replies = Array.isArray(comment.replies) ? comment.replies : []
            const isExpanded = Boolean(expandedReplies[comment._id])
            const groupedReplies = isExpanded ? groupRepliesTwoLevel(replies) : []

            return (
              <div key={comment._id}>
                <div className="relative">
                  {isExpanded && replies.length > 0 && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[15px] sm:left-[19px] top-[36px] sm:top-[44px] bottom-0 w-[1.5px] bg-slate-200"
                    />
                  )}

                  <CommentRow {...rowPropsFor(comment)} />

                  {replies.length > 0 && !isExpanded && (
                    <div className="pl-[42px] sm:pl-[52px] mt-1">
                      <button
                        type="button"
                        onClick={() => toggleReplies(comment._id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 -ml-3 rounded-full text-xs sm:text-[13px] font-semibold text-[#5B3DF5] hover:bg-indigo-50 transition-colors cursor-pointer"
                      >
                        <ChevronIcon direction="down" />
                        <span>
                          View {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>

                {replies.length > 0 && isExpanded && (
                  <div>
                    {groupedReplies.map((reply) => {
                      const subReplies = reply.subReplies || []
                      return (
                        <div
                          key={reply._id}
                          className="relative pl-[42px] sm:pl-[52px] pt-3"
                        >
                          {/* Root vertical spine continuing down to next Level-1 reply / Hide replies */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-[15px] sm:left-[19px] top-0 bottom-0 w-[1.5px] bg-slate-200"
                          />
                          {/* Curved branch from root spine to this Level-1 reply avatar */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-[15px] sm:left-[19px] top-0 w-5 sm:w-6 h-[24px] border-l-[1.5px] border-b-[1.5px] border-slate-200 rounded-bl-xl"
                          />

                          <div className="relative">
                            {subReplies.length > 0 && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute left-[11px] top-[28px] bottom-0 w-[1.5px] bg-slate-200"
                              />
                            )}
                            <CommentRow
                              {...rowPropsFor(reply, {
                                isReply: true,
                                hasSubReplies: subReplies.length > 0,
                              })}
                            />
                          </div>

                          {/* Level-2 sub-replies branched off this Level-1 reply's avatar */}
                          {subReplies.length > 0 && (
                            <div>
                              {subReplies.map((subReply, subIdx) => {
                                const isLastSub = subIdx === subReplies.length - 1
                                return (
                                  <div
                                    key={subReply._id}
                                    className="relative pl-[34px] sm:pl-[36px] pt-3"
                                  >
                                    {!isLastSub && (
                                      <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute left-[11px] top-0 bottom-0 w-[1.5px] bg-slate-200"
                                      />
                                    )}
                                    <span
                                      aria-hidden="true"
                                      className="pointer-events-none absolute left-[11px] top-0 w-[18px] sm:w-[20px] h-[24px] border-l-[1.5px] border-b-[1.5px] border-slate-200 rounded-bl-xl"
                                    />

                                    <CommentRow
                                      {...rowPropsFor(subReply, { isReply: true })}
                                    />
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      )
                    })}

                    <div className="relative pl-[42px] sm:pl-[52px] pt-2">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-[15px] sm:left-[19px] top-0 w-5 sm:w-6 h-[23px] border-l-[1.5px] border-b-[1.5px] border-slate-200 rounded-bl-xl"
                      />
                      <button
                        type="button"
                        onClick={() => toggleReplies(comment._id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <span>Hide replies</span>
                        <ChevronIcon direction="up" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <p className="text-sm text-slate-500 text-center py-6">
          No comments yet. Be the first to share your thoughts!
        </p>
      )}
    </section>
  )
}

export default BlogComments

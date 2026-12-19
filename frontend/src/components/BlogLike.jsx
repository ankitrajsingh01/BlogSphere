import React from 'react'

const HeartIcon = ({ filled }) => (
  <svg
    className="w-4 h-4 shrink-0"
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 20.5s-7.5-4.35-9.5-9.15C1.15 8.1 3.15 4.5 6.85 4.5c2.05 0 3.7 1.1 5.15 2.75C13.45 5.6 15.1 4.5 17.15 4.5c3.7 0 5.7 3.6 4.35 6.85-2 4.8-9.5 9.15-9.5 9.15z"
    />
  </svg>
)

/**
 * Reusable blog like trigger supporting a compact counter stat or primary action button.
 */
const BlogLike = ({
  isLiked = false,
  count = 0,
  onToggle,
  variant = 'button',
  label,
}) => {
  if (variant === 'stat') {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isLiked}
        aria-label={isLiked ? 'Unlike post' : 'Like post'}
        className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors cursor-pointer ${
          isLiked
            ? 'text-rose-600 animate-heart-pop'
            : 'text-slate-600 hover:text-rose-600'
        }`}
      >
        <span className={isLiked ? 'text-rose-500' : 'text-rose-500/80'}>
          <HeartIcon filled={isLiked} />
        </span>
        <span>{count}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isLiked}
      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer shadow-xs ${
        isLiked
          ? 'bg-rose-600 text-white hover:bg-rose-700 animate-heart-pop'
          : 'bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] text-white hover:shadow-md hover:shadow-indigo-500/25'
      }`}
    >
      <HeartIcon filled={isLiked} />
      <span>{label ?? (isLiked ? 'Liked' : 'Like')}</span>
    </button>
  )
}

export default BlogLike

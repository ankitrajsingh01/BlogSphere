import React from 'react'

/**
 * Reusable bookmark/save toggle button for a blog post.
 */
const BlogSave = ({ isSaved = false, onToggle, variant = 'button' }) => {
  const icon = (
    <svg
      className="w-4 h-4 shrink-0"
      viewBox="0 0 24 24"
      fill={isSaved ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
      />
    </svg>
  )

  if (variant === 'inline') {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isSaved}
        className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors cursor-pointer ${
          isSaved ? 'text-[#5B3DF5]' : 'text-slate-600 hover:text-[#5B3DF5]'
        }`}
      >
        {icon}
        <span>{isSaved ? 'Saved' : 'Save'}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isSaved}
      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
        isSaved
          ? 'text-[#5B3DF5] bg-indigo-50 border-indigo-200'
          : 'text-slate-700 bg-white border-slate-200 hover:border-indigo-200 hover:text-[#5B3DF5]'
      }`}
    >
      {icon}
      <span>{isSaved ? 'Saved' : 'Save'}</span>
    </button>
  )
}

export default BlogSave

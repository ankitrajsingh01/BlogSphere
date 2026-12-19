import React from 'react'
import { Link } from 'react-router-dom'

/**
 * Reusable pill-styled "View all" action button/link with an emerald-teal accent.
 */
const ViewAllButton = ({
  to,
  onClick,
  label = 'View all',
  className = '',
}) => {
  const classes = `group inline-flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-full bg-white border border-emerald-200/90 shadow-xs hover:border-emerald-500/60 hover:shadow-md hover:shadow-emerald-500/12 hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${className}`

  const content = (
    <>
      <span className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-emerald-700 transition-colors">
        {label}
      </span>
      <span className="w-6.5 h-6.5 rounded-full bg-emerald-50 text-emerald-600 group-hover:bg-gradient-to-r group-hover:from-emerald-500 group-hover:to-teal-600 group-hover:text-white flex items-center justify-center transition-all duration-200">
        <svg
          className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </span>
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    )
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      {content}
    </button>
  )
}

export default ViewAllButton

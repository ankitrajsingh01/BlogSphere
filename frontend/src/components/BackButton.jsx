import React from 'react'
import { Link } from 'react-router-dom'

/**
 * Reusable pill-styled navigation back button with animated arrow badge.
 */
const BackButton = ({
  to = '/',
  label = 'Back to Home',
  variant = 'pill',
  className = '',
}) => {
  const arrowSvg = (
    <svg
      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  )

  if (variant === 'primary') {
    return (
      <Link
        to={to}
        className={`group inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] shadow-md shadow-indigo-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap shrink-0 ${className}`}
      >
        {arrowSvg}
        <span>{label}</span>
      </Link>
    )
  }

  return (
    <Link
      to={to}
      className={`group inline-flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full bg-white/95 border border-indigo-200/80 shadow-xs hover:border-[#5B3DF5]/60 hover:shadow-md hover:shadow-indigo-500/10 hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap shrink-0 ${className}`}
    >
      <span className="w-7 h-7 rounded-full bg-indigo-50 text-[#5B3DF5] group-hover:bg-gradient-to-r group-hover:from-[#5B3DF5] group-hover:to-[#4F46E5] group-hover:text-white flex items-center justify-center transition-all duration-200">
        {arrowSvg}
      </span>
      <span className="text-xs sm:text-sm font-semibold text-slate-700 group-hover:text-[#5B3DF5] transition-colors">
        {label}
      </span>
    </Link>
  )
}

export default BackButton

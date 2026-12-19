import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getUserAvatarColor } from '../utils/avatarColor'

const ProfileDropdown = ({ user, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null)
  const dropdownRef = useRef(null)
  const avatarFailed = Boolean(user?.avatar) && failedAvatarUrl === user.avatar

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const renderAvatar = (sizeClass = 'w-8 h-8 text-xs') => {
    if (user?.avatar && !avatarFailed) {
      return (
        <img
          src={user.avatar}
          alt={user.name || 'Profile'}
          referrerPolicy="no-referrer"
          onError={() => setFailedAvatarUrl(user.avatar)}
          className={`${sizeClass} rounded-full object-cover ring-2 ring-indigo-200/80 shrink-0`}
        />
      )
    }

    const avatarColor = getUserAvatarColor(user)

    return (
      <span
        className={`${sizeClass} rounded-full ${avatarColor} text-white font-bold flex items-center justify-center uppercase shrink-0`}
      >
        {user?.name?.charAt(0) || 'U'}
      </span>
    )
  }

  const firstName = (user?.name || 'User').trim().split(/\s+/)[0]

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Pill Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Open profile menu"
        className={`group inline-flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-full bg-white border transition-all duration-200 cursor-pointer ${
          isOpen
            ? 'border-[#5B3DF5]/60 shadow-md shadow-indigo-500/15 ring-2 ring-[#5B3DF5]/10'
            : 'border-indigo-200/85 shadow-xs hover:border-[#5B3DF5]/50 hover:shadow-md hover:shadow-indigo-500/10 hover:-translate-y-0.5'
        }`}
      >
        <span className="relative shrink-0">
          {renderAvatar('w-8 h-8 text-xs')}
          <span
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
            aria-hidden="true"
          />
        </span>

        <span className="hidden sm:inline-block max-w-[110px] truncate text-xs font-bold text-slate-800 group-hover:text-[#5B3DF5] transition-colors">
          {firstName}
        </span>

        <span
          className={`w-5 h-5 rounded-full flex items-center justify-center transition-all duration-200 ${
            isOpen
              ? 'bg-[#5B3DF5] text-white rotate-180'
              : 'bg-indigo-50 text-[#5B3DF5] group-hover:bg-indigo-100'
          }`}
        >
          <svg
            className="w-3.5 h-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 mt-2.5 w-68 rounded-2xl bg-white border border-indigo-100 shadow-xl shadow-indigo-500/15 overflow-hidden z-50 animate-fade-up"
        >
          {/* User Name & Gmail Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#F4F1FF] via-[#F7F5FF] to-white border-b border-indigo-100/80 flex items-center gap-3">
            {renderAvatar('w-10 h-10 text-sm')}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 truncate">
                {user?.name || 'BlogSphere User'}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {user?.email || ''}
              </p>
            </div>
          </div>

          {/* Menu Actions */}
          <div className="py-1.5 px-2 space-y-0.5">
            <Link
              to="/dashboard"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-[#5B3DF5] hover:bg-[#F5F3FF] transition-colors"
            >
              <svg
                className="w-4.5 h-4.5 text-[#5B3DF5] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z"
                />
              </svg>
              <span>Dashboard</span>
            </Link>

            <Link
              to="/profile"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-[#5B3DF5] hover:bg-[#F5F3FF] transition-colors"
            >
              <svg
                className="w-4.5 h-4.5 text-[#5B3DF5] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20 21a8 8 0 0 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
                />
              </svg>
              <span>Profile</span>
            </Link>

            <Link
              to="/add-blog"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-[#5B3DF5] hover:bg-[#F5F3FF] transition-colors"
            >
              <svg
                className="w-4.5 h-4.5 text-[#5B3DF5] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 5v14M5 12h14"
                />
              </svg>
              <span>Add Blog</span>
            </Link>
          </div>

          {/* Logout */}
          <div className="pt-1.5 pb-2 mt-1 border-t border-slate-100 px-2">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false)
                onLogout?.()
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <svg
                className="w-4.5 h-4.5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"
                />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProfileDropdown

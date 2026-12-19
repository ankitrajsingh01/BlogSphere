import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BlogsphereLogo from './BlogsphereLogo'
import ProfileDropdown from './ProfileDropdown'
import {
  clearAuthSession,
  fetchCurrentUser,
  getStoredUser,
  logoutUser,
  saveAuthSession,
} from '../utils/api'

const Navbar = ({ searchQuery = '', onSearchChange, showSearch = false }) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [localQuery, setLocalQuery] = useState('')
  const [currentUser, setCurrentUser] = useState(() => getStoredUser())
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    const syncFromStorage = () => {
      if (active) setCurrentUser(getStoredUser())
    }
    window.addEventListener('auth-user-updated', syncFromStorage)

    fetchCurrentUser()
      .then((data) => {
        if (active && data?.user) {
          localStorage.setItem('user', JSON.stringify(data.user))
          setCurrentUser(data.user)
        }
      })
      .catch((err) => {
        if (active && err.status === 401) {
          clearAuthSession()
          setCurrentUser(null)
        }
      })
    return () => {
      active = false
      window.removeEventListener('auth-user-updated', syncFromStorage)
    }
  }, [])

  const handleLogout = async () => {
    try {
      await logoutUser()
    } catch {
      // Clear local state even if backend is unreachable
    } finally {
      clearAuthSession()
      setCurrentUser(null)
      setMenuOpen(false)
      navigate('/')
    }
  }

  const queryValue = onSearchChange ? searchQuery : localQuery

  const handleSearchInput = (e) => {
    const val = e.target.value
    if (onSearchChange) {
      onSearchChange(val)
    } else {
      setLocalQuery(val)
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (!onSearchChange && queryValue.trim()) {
      navigate(`/explore?q=${encodeURIComponent(queryValue.trim())}`)
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#F2EFFF]/98 via-[#F6F4FF]/98 to-[#EFEAFF]/98 border-b border-indigo-200/50 animate-nav-down">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-[74px] flex items-center justify-between gap-4">
        {/* Left: BlogSphere Logo */}
        <Link to="/" className="flex items-center group shrink-0" aria-label="BlogSphere Home">
          <BlogsphereLogo
            width={220}
            height={46}
            className="w-[180px] sm:w-[220px] h-auto transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </Link>

        {/* Right: Search + Auth / Profile Dropdown */}
        <div className="hidden md:flex items-center gap-3 ml-auto">
          {showSearch && (
            <form onSubmit={handleSearchSubmit} className="relative">
              <svg
                className="w-4 h-4 text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={queryValue}
                onChange={handleSearchInput}
                placeholder="Search blogs..."
                aria-label="Search blogs"
                className="w-56 lg:w-68 pl-9 pr-4 py-2 text-sm bg-white/95 border border-indigo-200/80 rounded-full text-slate-700 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:bg-white focus:border-[#5B3DF5] focus:ring-2 focus:ring-[#5B3DF5]/15 transition-all"
              />
            </form>
          )}

          {currentUser ? (
            <ProfileDropdown user={currentUser} onLogout={handleLogout} />
          ) : (
            <>
              <Link
                to="/login"
                className="px-5 py-2 text-sm font-semibold text-[#5B3DF5] bg-white/85 border border-indigo-200/90 rounded-full shadow-2xs hover:bg-white hover:border-[#5B3DF5]/60 hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] via-[#5338F0] to-[#4F46E5] rounded-full shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/35 hover:-translate-y-0.5 transition-all duration-200"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Right Controls */}
        <div className="md:hidden flex items-center gap-2 ml-auto">
          {currentUser && (
            <ProfileDropdown user={currentUser} onLogout={handleLogout} />
          )}

          {(showSearch || !currentUser) && (
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              className="p-2 rounded-full text-slate-700 hover:bg-white/70 transition-colors cursor-pointer"
            >
              {menuOpen ? (
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 6l12 12M6 18L18 6" strokeLinecap="round" />
                </svg>
              ) : (
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (showSearch || !currentUser) && (
        <div className="md:hidden border-t border-indigo-200/60 bg-gradient-to-b from-[#F4F2FF] to-[#FAF9FF] px-5 py-4 space-y-4 shadow-lg">
          {showSearch && (
            <form onSubmit={handleSearchSubmit} className="relative">
              <svg
                className="w-4 h-4 text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={queryValue}
                onChange={handleSearchInput}
                placeholder="Search blogs..."
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-white/85 border border-indigo-200/80 rounded-full text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#5B3DF5]"
              />
            </form>
          )}

          {!currentUser && (
            <div className="flex items-center gap-3 pt-1">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center py-2.5 text-sm font-semibold text-[#5B3DF5] bg-white/85 border border-indigo-200 rounded-full hover:bg-white"
              >
                Login
              </Link>
              <Link
                to="/signup"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] rounded-full shadow-sm shadow-indigo-500/25"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}

export default Navbar

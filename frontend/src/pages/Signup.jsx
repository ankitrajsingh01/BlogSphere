import React, { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import AuthLayout from '../components/AuthLayout'
import AuthSuccessCard from '../components/AuthSuccessCard'
import { saveAuthSession, signupUser } from '../utils/api'

const Signup = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isAccountCreated, setIsAccountCreated] = useState(false)
  const navigate = useNavigate()

  const handleRedirectHome = useCallback(() => {
    navigate('/', { replace: true })
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error('Name is required.')
      return
    }
    if (!email.trim()) {
      toast.error('Email address is required.')
      return
    }
    if (!password.trim()) {
      toast.error('Password is required.')
      return
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters long.')
      return
    }

    try {
      setIsSubmitting(true)
      const data = await signupUser({
        name: name.trim(),
        email: email.trim(),
        password,
      })
      saveAuthSession(data)
      setIsAccountCreated(true)
    } catch (err) {
      toast.error(err.message || 'Failed to create account. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isAccountCreated) {
    return (
      <AuthSuccessCard
        title="Account created successfully"
        initialSeconds={3}
        onRedirect={handleRedirectHome}
      />
    )
  }

  return (
    <AuthLayout mode="signup">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>

        <div>
          <label htmlFor="signup-name" className="sr-only">
            Name
          </label>
          <input
            id="signup-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            autoComplete="name"
            disabled={isSubmitting}
            className="w-full px-4 py-3 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#5B3DF5] focus:ring-2 focus:ring-[#5B3DF5]/15 transition-all disabled:opacity-60"
          />
        </div>

        <div>
          <label htmlFor="signup-email" className="sr-only">
            Email Address
          </label>
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            autoComplete="email"
            disabled={isSubmitting}
            className="w-full px-4 py-3 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#5B3DF5] focus:ring-2 focus:ring-[#5B3DF5]/15 transition-all disabled:opacity-60"
          />
        </div>

        <div className="relative">
          <label htmlFor="signup-password" className="sr-only">
            Password
          </label>
          <input
            id="signup-password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoComplete="new-password"
            disabled={isSubmitting}
            className="w-full pl-4 pr-11 py-3 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#5B3DF5] focus:ring-2 focus:ring-[#5B3DF5]/15 transition-all disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            {showPassword ? (
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M3 3l18 18" strokeLinecap="round" />
                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" strokeLinecap="round" />
                <path d="M9.9 5.1A10.4 10.4 0 0 1 12 5c5 0 9 4 10 7-.4 1.3-1.2 2.6-2.3 3.7M6.6 6.6C4.4 8 2.9 10 2 12c1 3 5 7 10 7 1.6 0 3.1-.4 4.4-1.1" strokeLinecap="round" />
              </svg>
            ) : (
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] via-[#5338F0] to-[#4F46E5] rounded-xl shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/35 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          {isSubmitting ? 'Creating Account...' : 'Create Account'}
        </button>

        <p className="pt-2 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#5B3DF5] hover:underline">
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}

export default Signup

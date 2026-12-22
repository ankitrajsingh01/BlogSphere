import React from 'react'
import { FcGoogle } from 'react-icons/fc'
import { API_BASE_URL } from '../api/axios'

const GoogleLogin = ({ disabled = false }) => {
  const handleGoogleAuth = () => {
    window.location.href = `${API_BASE_URL}/api/auth/google`
  }

  return (
    <button
      type="button"
      onClick={handleGoogleAuth}
      disabled={disabled}
      className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 flex items-center justify-center gap-2.5 shadow-2xs transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
    >
      <FcGoogle className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span>Continue with Google</span>
    </button>
  )
}

export default GoogleLogin

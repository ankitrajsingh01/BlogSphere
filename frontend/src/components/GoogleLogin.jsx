import React, { useEffect, useRef, useState } from 'react'
import { FcGoogle } from 'react-icons/fc'
import { toast } from 'react-toastify'
import { API_BASE_URL } from '../api/axios'
import { wakeUpServer } from '../utils/api'

const GoogleLogin = ({ disabled = false }) => {
  const [isConnecting, setIsConnecting] = useState(false)
  const abortControllerRef = useRef(null)

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [])

  const handleGoogleAuth = async () => {
    if (disabled || isConnecting) return

    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      setIsConnecting(true)
      await wakeUpServer({ signal: controller.signal })
      if (!controller.signal.aborted) {
        window.location.href = `${API_BASE_URL}/api/auth/google`
      }
    } catch (error) {
      if (controller.signal.aborted || error?.code === 'ERR_CANCELED' || error?.name === 'AbortError') {
        return
      }
      setIsConnecting(false)
      toast.error(error?.message || 'Unable to connect to server. Please try again.')
    }
  }

  return (
    <button
      type="button"
      onClick={handleGoogleAuth}
      disabled={disabled || isConnecting}
      aria-busy={isConnecting}
      className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 flex items-center justify-center gap-2.5 shadow-2xs transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {isConnecting ? (
        <>
          <span
            className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-[#5B3DF5] animate-spin shrink-0"
            aria-hidden="true"
          />
          <span>Connecting to server...</span>
        </>
      ) : (
        <>
          <FcGoogle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>Continue with Google</span>
        </>
      )}
    </button>
  )
}

export default GoogleLogin

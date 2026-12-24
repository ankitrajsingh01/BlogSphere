import React, { useEffect, useRef, useState } from 'react'
import { FcGoogle } from 'react-icons/fc'
import { toast } from 'react-toastify'
import { API_BASE_URL } from '../api/axios'
import { wakeUpServer } from '../utils/api'

const GoogleLogin = ({ disabled = false }) => {
  const [isConnecting, setIsConnecting] = useState(false)
  const [isSlowWakeup, setIsSlowWakeup] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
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

    const slowTimer = setTimeout(() => {
      if (!controller.signal.aborted) {
        setIsSlowWakeup(true)
      }
    }, 4000)

    try {
      setIsConnecting(true)
      setIsSlowWakeup(false)
      setErrorMessage('')
      await wakeUpServer({ signal: controller.signal })
      if (!controller.signal.aborted) {
        window.location.href = `${API_BASE_URL}/api/auth/google`
      }
    } catch (error) {
      if (controller.signal.aborted || error?.code === 'ERR_CANCELED' || error?.name === 'AbortError') {
        return
      }
      const message = error?.message || 'Unable to connect to server. Please try again.'
      setIsConnecting(false)
      setIsSlowWakeup(false)
      setErrorMessage(message)
      toast.error(message)
    } finally {
      clearTimeout(slowTimer)
    }
  }

  return (
    <div>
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
            <span>
              {isSlowWakeup ? 'Waking up server (~1 min)...' : 'Connecting to server...'}
            </span>
          </>
        ) : (
          <>
            <FcGoogle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Continue with Google</span>
          </>
        )}
      </button>

      {errorMessage && (
        <p role="alert" className="mt-2 text-xs text-red-600 text-center">
          {errorMessage}
        </p>
      )}
    </div>
  )
}

export default GoogleLogin

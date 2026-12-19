import React, { useEffect, useState } from 'react'

const AuthSuccessCard = ({
  title = 'Successfully signed in',
  initialSeconds = 3,
  onRedirect,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds)

  useEffect(() => {
    if (secondsLeft <= 0) {
      const redirectTimer = setTimeout(() => {
        onRedirect?.()
      }, 150)
      return () => clearTimeout(redirectTimer)
    }

    const tickTimer = setTimeout(() => {
      setSecondsLeft((prev) => Math.max(prev - 1, 0))
    }, 1000)

    return () => clearTimeout(tickTimer)
  }, [secondsLeft, onRedirect])

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F4F2FF] via-[#F8F7FF] to-[#EDE9FE] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[440px] min-h-[400px] bg-white rounded-3xl shadow-2xl shadow-indigo-500/10 border border-indigo-100/80 px-8 py-14 flex flex-col items-center justify-center text-center animate-fade-up">
        <div
          className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25"
          aria-hidden="true"
        >
          <svg
            className="w-6 h-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
          >
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <h1 className="mt-5 text-xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Redirecting in {secondsLeft} {secondsLeft === 1 ? 'second' : 'seconds'}...
        </p>
      </div>
    </div>
  )
}

export default AuthSuccessCard

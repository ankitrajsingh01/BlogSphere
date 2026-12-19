import React from 'react'

const Loader = ({ text = 'Loading blogs...', fullScreen = false }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`relative flex flex-col items-center justify-center gap-4 ${
        fullScreen
          ? 'min-h-[78vh] w-full bg-gradient-to-b from-[#F4F2FF] via-[#F9F8FF] to-white'
          : 'py-16 w-full'
      }`}
    >
      {/* Pure Round Multi-Layer Orbital Spinner */}
      <div className="relative flex items-center justify-center w-20 h-20 rounded-full">
        {/* Soft Round Ambient Glow */}
        <span
          className="absolute -inset-2 rounded-full bg-indigo-400/25 blur-xl animate-pulse"
          aria-hidden="true"
        />

        {/* Outer Spinning Ring with Glowing Dot */}
        <div
          className="absolute inset-0 rounded-full border-[3px] border-indigo-100 border-t-[#5B3DF5] border-r-[#7C3AED] animate-spin"
          aria-hidden="true"
        >
          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#5B3DF5] shadow-md shadow-indigo-500/70" />
        </div>

        {/* Middle Counter-Rotating Dashed Ring */}
        <div
          className="absolute inset-2.5 rounded-full border-2 border-dashed border-indigo-300/90 animate-spin-reverse"
          aria-hidden="true"
        />

        {/* Inner Round Gradient Core */}
        <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-[#6D4AFF] via-[#5B3DF5] to-[#4338CA] shadow-lg shadow-indigo-500/35 ring-2 ring-white flex items-center justify-center">
          <svg
            className="w-5 h-5 text-white animate-pulse"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M18.9 7.8c-2.5.1-5.1 1.4-6.9 3.6l-2.8 3.5c-.7.9-.9 2-.7 3.1l-.9 2a.5.5 0 0 0 .64.64l2-.9c1.1.2 2.2 0 3.1-.7l3.5-2.8c2.2-1.8 3.5-4.4 3.6-6.9a1.4 1.4 0 0 0-1.5-1.5Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>

      {/* Minimal Status Label */}
      {text && (
        <p className="text-sm font-semibold text-slate-600 tracking-tight">
          {text}
        </p>
      )}
    </div>
  )
}

export default Loader

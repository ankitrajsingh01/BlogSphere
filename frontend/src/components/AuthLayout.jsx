import React from 'react'
import { Link } from 'react-router-dom'
import GoogleLogin from './GoogleLogin'

const LoginIllustration = () => (
  <svg
    viewBox="0 0 380 260"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full max-w-[330px] mx-auto animate-float-slow select-none"
    role="img"
    aria-label="Person blogging on laptop"
  >
    {/* Soft ambient circle */}
    <circle cx="195" cy="145" r="105" fill="#FFFFFF" fillOpacity="0.12" />
    <ellipse cx="185" cy="235" rx="135" ry="14" fill="#312E81" fillOpacity="0.22" />

    {/* Potted Plant Left */}
    <g>
      <path d="M52 178C42 150 32 135 28 128C40 135 50 150 56 177Z" fill="#34D399" />
      <path d="M58 176C54 142 56 122 61 112C62 128 62 152 61 176Z" fill="#10B981" />
      <path d="M62 177C68 148 78 134 86 126C77 140 69 156 65 178Z" fill="#059669" />
      <path d="M40 176H78L72 222C71.5 225.5 68.5 228 65 228H53C49.5 228 46.5 225.5 46 222L40 176Z" fill="#4338CA" />
      <rect x="37" y="172" width="44" height="8" rx="4" fill="#6366F1" />
    </g>

    {/* Seated Person with Laptop */}
    <g>
      {/* Legs / Jeans */}
      <path d="M112 206C98 206 88 216 94 226C100 234 128 232 154 226L146 202Z" fill="#1E1B4B" />
      <path d="M236 206C250 206 260 216 254 226C248 234 220 232 194 226L202 202Z" fill="#1E1B4B" />
      {/* Shoes */}
      <ellipse cx="122" cy="229" rx="14" ry="7" fill="#F8FAFC" />
      <ellipse cx="226" cy="229" rx="14" ry="7" fill="#F8FAFC" />

      {/* Torso / White Tee */}
      <path d="M142 136C142 126 152 118 164 118H186C198 118 208 126 208 136L214 192H136L142 136Z" fill="#FFFFFF" />
      {/* Arms */}
      <path d="M144 132L122 172C119 178 124 184 131 182L149 176" stroke="#FDBA74" strokeWidth="14" strokeLinecap="round" />
      <path d="M206 132L228 172C231 178 226 184 219 182L201 176" stroke="#FDBA74" strokeWidth="14" strokeLinecap="round" />

      {/* Hair Back */}
      <path d="M148 88C148 64 198 64 202 92C206 112 214 122 206 134C194 144 156 142 146 128C140 116 146 102 148 88Z" fill="#1E1B4B" />
      {/* Neck & Head */}
      <rect x="169" y="106" width="12" height="16" rx="6" fill="#FDBA74" />
      <circle cx="175" cy="91" r="19" fill="#FED7AA" />
      {/* Hair Front */}
      <path d="M156 88C158 72 184 68 193 83C184 78 168 80 156 88Z" fill="#1E1B4B" />
      {/* Eyes & Smile */}
      <circle cx="169" cy="91" r="1.8" fill="#1E1B4B" />
      <circle cx="181" cy="91" r="1.8" fill="#1E1B4B" />
      <path d="M171 98C173.5 100.5 176.5 100.5 179 98" stroke="#C2410C" strokeWidth="1.8" strokeLinecap="round" />

      {/* Laptop */}
      <rect x="136" y="156" width="78" height="52" rx="8" fill="#E0E7FF" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="175" cy="182" r="5" fill="#FFFFFF" />
    </g>

    {/* Floating Badges Right */}
    <g className="animate-float-alt">
      <rect x="266" y="68" width="44" height="44" rx="12" fill="#FFFFFF" fillOpacity="0.92" />
      <rect x="277" y="81" width="22" height="18" rx="5" stroke="#5B3DF5" strokeWidth="2.4" />
      <circle cx="288" cy="90" r="3" fill="#5B3DF5" />

      <rect x="292" y="128" width="42" height="42" rx="12" fill="#2563EB" />
      <path d="M313 141L320 148L313 155L306 148Z" fill="#FFFFFF" />

      <rect x="276" y="182" width="42" height="42" rx="12" fill="#7C3AED" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.5" />
      <path d="M289 203L295 209L306 197" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    {/* Floating Mini Card */}
    <g className="animate-float-reverse">
      <rect x="238" y="118" width="38" height="38" rx="10" fill="#FDE68A" />
      <circle cx="257" cy="133" r="6" fill="#B45309" fillOpacity="0.7" />
      <path d="M247 148C249 142 265 142 267 148" fill="#B45309" fillOpacity="0.7" />
    </g>
  </svg>
)

const SignupIllustration = () => (
  <svg
    viewBox="0 0 380 260"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full max-w-[330px] mx-auto animate-float-slow select-none"
    role="img"
    aria-label="Creator holding giant pen"
  >
    <circle cx="195" cy="145" r="105" fill="#FFFFFF" fillOpacity="0.12" />
    <ellipse cx="185" cy="240" rx="130" ry="12" fill="#312E81" fillOpacity="0.2" />

    {/* Potted Plant Left */}
    <g>
      <path d="M50 184C38 154 28 138 24 130C38 138 48 154 54 183Z" fill="#818CF8" />
      <path d="M56 182C52 146 55 124 60 112C62 130 61 156 59 182Z" fill="#6366F1" />
      <path d="M60 183C68 152 78 136 86 128C77 144 69 162 64 184Z" fill="#4F46E5" />
      <path d="M38 182H76L70 230C69.5 233.5 66.5 236 63 236H51C47.5 236 44.5 233.5 44 230L38 182Z" fill="#4338CA" />
      <rect x="35" y="178" width="44" height="8" rx="4" fill="#6366F1" />
    </g>

    {/* Creator Character */}
    <g>
      {/* Shirt */}
      <path d="M124 182C126 154 144 142 174 142C204 142 222 154 224 182L228 240H120L124 182Z" fill="#DDD6FE" />
      {/* Hair */}
      <path d="M144 102C142 74 198 70 202 104C204 120 198 132 188 136H156C146 132 145 118 144 102Z" fill="#1E1B4B" />
      {/* Neck & Face */}
      <rect x="167" y="128" width="14" height="18" rx="7" fill="#FDBA74" />
      <circle cx="174" cy="110" r="22" fill="#FED7AA" />
      <path d="M153 105C157 86 188 84 196 102C186 96 168 96 153 105Z" fill="#1E1B4B" />
      {/* Eyes & Smile */}
      <circle cx="167" cy="110" r="2" fill="#1E1B4B" />
      <circle cx="182" cy="110" r="2" fill="#1E1B4B" />
      <path d="M169 118C172 121 177 121 180 118" stroke="#C2410C" strokeWidth="2" strokeLinecap="round" />

      {/* Giant Pen held diagonally */}
      <g transform="rotate(34 225 160)">
        <rect x="205" y="64" width="24" height="175" rx="6" fill="#312E81" />
        <rect x="210" y="64" width="6" height="175" fill="#4338CA" />
        <rect x="228" y="88" width="5" height="42" rx="2.5" fill="#C7D2FE" />
        <path d="M205 64L217 42L229 64H205Z" fill="#F8FAFC" />
        <path d="M213 50L217 42L221 50H213Z" fill="#1E1B4B" />
      </g>

      {/* Hands holding pen */}
      <circle cx="184" cy="204" r="10" fill="#FDBA74" />
      <circle cx="242" cy="154" r="10" fill="#FDBA74" />
    </g>
  </svg>
)

const AuthLayout = ({ mode, children }) => {
  const isLogin = mode === 'login'

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F4F2FF] via-[#F8F7FF] to-[#EDE9FE] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl shadow-indigo-500/10 border border-indigo-100/80 overflow-hidden grid grid-cols-1 md:grid-cols-12 animate-fade-up">
        {/* Left Full-Cover Gradient + Illustration Panel */}
        <div className="md:col-span-5 flex flex-col">
          <div className="flex-1 bg-gradient-to-br from-[#5B3DF5] via-[#6D4AFF] to-[#8B78FF] px-7 pt-10 pb-6 text-white flex flex-col justify-between relative overflow-hidden">
            <div className="relative z-10">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {isLogin ? 'Welcome Back!' : 'Join Our Community!'}
              </h1>
              <p className="mt-2.5 text-sm text-indigo-100 leading-relaxed max-w-xs">
                {isLogin
                  ? 'Login to continue your blogging journey.'
                  : 'Create your account and start sharing your thoughts.'}
              </p>
            </div>

            <div className="mt-6 relative z-10">
              {isLogin ? <LoginIllustration /> : <SignupIllustration />}
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 px-6 sm:px-10 py-9 sm:py-11 flex flex-col justify-center bg-white">
          {/* Switcher Tabs */}
          <div className="grid grid-cols-2 border-b border-slate-200 mb-6">
            <Link
              to="/login"
              className={`py-2.5 text-center text-sm font-bold transition-all border-b-2 -mb-px ${
                isLogin
                  ? 'border-[#5B3DF5] text-[#5B3DF5] bg-indigo-50/50 rounded-t-lg'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Login
            </Link>
            <Link
              to="/signup"
              className={`py-2.5 text-center text-sm font-bold transition-all border-b-2 -mb-px ${
                !isLogin
                  ? 'border-[#5B3DF5] text-[#5B3DF5] bg-indigo-50/50 rounded-t-lg'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign Up
            </Link>
          </div>

          {/* Continue with Google */}
          <GoogleLogin />

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-xs font-medium text-slate-400">or</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {children}
        </div>
      </div>
    </div>
  )
}

export default AuthLayout

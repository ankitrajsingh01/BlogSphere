import React from 'react'

const HeroIllustration = () => {
  return (
    <div className="relative w-full max-w-[500px] mx-auto select-none animate-hero-visual">
      {/* Ambient glow behind illustration (radial-gradient avoids GPU blur repaints) */}
      <div
        className="pointer-events-none absolute inset-2 rounded-full -z-10 animate-pulse-soft"
        style={{
          background:
            'radial-gradient(circle, rgba(91, 61, 245, 0.16) 0%, rgba(165, 180, 252, 0.14) 45%, rgba(233, 213, 255, 0) 75%)',
        }}
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 540 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto drop-shadow-sm"
        role="img"
        aria-label="BlogSphere modern blogging illustration"
      >
        <defs>
          <linearGradient id="platformGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EDE9FE" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#DDD6FE" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id="laptopBaseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#312E81" />
          </linearGradient>
          <linearGradient id="cardGlassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#EDE9FE" stopOpacity="0.72" />
          </linearGradient>
          <linearGradient id="coralGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id="blueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="greenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
          <filter id="softShadow" x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#4338CA" floodOpacity="0.14" />
          </filter>
        </defs>

        {/* Soft oval stage platform */}
        <ellipse cx="275" cy="316" rx="215" ry="64" fill="url(#platformGrad)" />
        <ellipse cx="268" cy="308" rx="145" ry="26" fill="#4338CA" fillOpacity="0.08" />

        {/* Subtle decorative background clouds / puffs */}
        <circle cx="115" cy="240" r="34" fill="#E0E7FF" fillOpacity="0.55" />
        <circle cx="145" cy="222" r="24" fill="#EDE9FE" fillOpacity="0.7" />
        <circle cx="408" cy="225" r="32" fill="#E0E7FF" fillOpacity="0.5" />

        {/* Floating decorative dots & sparkles */}
        <g className="animate-pulse-soft">
          <circle cx="130" cy="112" r="4" fill="#A5B4FC" />
          <circle cx="412" cy="84" r="3.5" fill="#818CF8" />
          <circle cx="96" cy="215" r="3" fill="#C4B5FD" />
          <path d="M168 74L171 81L178 84L171 87L168 94L165 87L158 84L165 81Z" fill="#A5B4FC" />
          <path d="M446 146L448.5 151L453.5 153.5L448.5 156L446 161L443.5 156L438.5 153.5L443.5 151Z" fill="#C4B5FD" />
        </g>

        {/* Main Laptop Group */}
        <g filter="url(#softShadow)">
          {/* Laptop Screen Lid */}
          <path
            d="M178 134C178 128.477 182.477 124 188 124H372C377.523 124 382 128.477 382 134L365 256C364.3 260.6 360.3 264 355.6 264H186.4C181.2 264 177 259.8 177 254.6L178 134Z"
            fill="#1E1B4B"
          />
          {/* Inner White Screen */}
          <path
            d="M187 137C187 133.686 189.686 131 193 131H367C370.314 131 373 133.686 373 137L357 250C356.6 252.8 354.2 255 351.3 255H192.7C189.5 255 187 252.5 187 249.3V137Z"
            fill="#FFFFFF"
          />
          {/* Screen Content Wireframe */}
          <rect x="202" y="148" width="96" height="12" rx="6" fill="#C7D2FE" />
          <rect x="202" y="170" width="138" height="8" rx="4" fill="#E0E7FF" />
          <rect x="202" y="186" width="124" height="8" rx="4" fill="#E0E7FF" />
          <rect x="202" y="202" width="102" height="8" rx="4" fill="#EEF2FF" />
          <rect x="202" y="218" width="76" height="8" rx="4" fill="#EEF2FF" />

          {/* Purple pill tag inside screen */}
          <rect x="292" y="198" width="46" height="22" rx="11" fill="#5B3DF5" />
          <circle cx="305" cy="209" r="4" fill="#FFFFFF" fillOpacity="0.9" />
          <rect x="313" y="206" width="16" height="6" rx="3" fill="#DDD6FE" />

          {/* Laptop Keyboard Deck */}
          <path
            d="M180 264H360L316 312C312.5 315.8 307.6 318 302.4 318H116C110.2 318 107.2 311 111.2 306.8L180 264Z"
            fill="url(#laptopBaseGrad)"
          />
          {/* Keyboard Subtle Keys Grid */}
          <path
            d="M185 272H334L312 294H152L185 272Z"
            fill="#312E81"
            fillOpacity="0.65"
          />
          {/* Trackpad */}
          <path
            d="M182 299H244L235 311H168L182 299Z"
            fill="#6366F1"
            fillOpacity="0.45"
          />
        </g>

        {/* Floating Blog Article Cards rising from screen */}
        <g className="animate-float-slow" filter="url(#softShadow)">
          {/* Left Floating Card */}
          <rect x="205" y="64" width="68" height="82" rx="10" fill="url(#cardGlassGrad)" stroke="#C7D2FE" strokeWidth="1.5" />
          <rect x="215" y="75" width="48" height="9" rx="4.5" fill="#818CF8" />
          <rect x="215" y="92" width="44" height="5.5" rx="2.75" fill="#C7D2FE" />
          <rect x="215" y="103" width="38" height="5.5" rx="2.75" fill="#C7D2FE" />
          <rect x="215" y="114" width="42" height="5.5" rx="2.75" fill="#DDD6FE" />
          <rect x="215" y="125" width="28" height="5.5" rx="2.75" fill="#DDD6FE" />

          {/* Right Floating Card */}
          <rect x="288" y="54" width="70" height="84" rx="10" fill="url(#cardGlassGrad)" stroke="#C7D2FE" strokeWidth="1.5" />
          <circle cx="323" cy="54" r="7" fill="#6366F1" />
          <circle cx="323" cy="54" r="3" fill="#FFFFFF" />
          <rect x="298" y="69" width="50" height="8" rx="4" fill="#A5B4FC" />
          <rect x="298" y="84" width="46" height="5.5" rx="2.75" fill="#C7D2FE" />
          <rect x="298" y="95" width="40" height="5.5" rx="2.75" fill="#C7D2FE" />
          <rect x="298" y="106" width="44" height="5.5" rx="2.75" fill="#DDD6FE" />
          <rect x="298" y="117" width="30" height="5.5" rx="2.75" fill="#DDD6FE" />
        </g>

        {/* Left Blue Floating Badge */}
        <g className="animate-float-alt" filter="url(#softShadow)">
          <path
            d="M126 144C126 129.641 137.641 118 152 118C166.359 118 178 129.641 178 144C178 158.359 166.359 170 152 170H131C128.239 170 126 167.761 126 165V144Z"
            fill="url(#blueGrad)"
          />
          <circle cx="152" cy="144" r="9.5" stroke="#FFFFFF" strokeWidth="3.2" />
          <circle cx="152" cy="144" r="2.5" fill="#FFFFFF" />
        </g>

        {/* Top-Right Green Floating Badge */}
        <g className="animate-float-reverse" filter="url(#softShadow)">
          <path
            d="M402 118C402 104.745 412.745 94 426 94C439.255 94 450 104.745 450 118C450 131.255 439.255 142 426 142H408C404.686 142 402 139.314 402 136V118Z"
            fill="url(#greenGrad)"
          />
          <path
            d="M418 117C418 112.582 421.582 109 426 109C430.418 109 434 112.582 434 117V121C434 125.418 430.418 129 426 129C421.582 129 418 125.418 418 121V117Z"
            stroke="#FFFFFF"
            strokeWidth="2.8"
          />
          <circle cx="426" cy="119" r="2.5" fill="#FFFFFF" />
        </g>

        {/* Mid-Right Warm Coral/Orange Floating Badge */}
        <g className="animate-float-alt" filter="url(#softShadow)">
          <rect x="434" y="176" width="44" height="44" rx="12" fill="url(#coralGrad)" />
          <rect x="444" y="187" width="24" height="22" rx="6" stroke="#FFFFFF" strokeWidth="2.5" strokeOpacity="0.85" />
          <circle cx="456" cy="198" r="4" fill="#FFFFFF" fillOpacity="0.9" />
        </g>

        {/* Right Side Mini Note Card */}
        <g filter="url(#softShadow)">
          <rect x="372" y="216" width="48" height="62" rx="8" fill="#FFFFFF" fillOpacity="0.92" stroke="#E0E7FF" strokeWidth="1.5" />
          <rect x="380" y="228" width="32" height="5" rx="2.5" fill="#A5B4FC" />
          <rect x="380" y="239" width="26" height="4" rx="2" fill="#DDD6FE" />
          <rect x="380" y="249" width="28" height="4" rx="2" fill="#DDD6FE" />
          <rect x="380" y="259" width="20" height="4" rx="2" fill="#E0E7FF" />
        </g>

        {/* Small Potted Plant on Desk Right */}
        <g>
          {/* Leaves */}
          <path d="M416 266C410 250 402 243 398 240C406 244 414 252 418 265Z" fill="#4338CA" />
          <path d="M419 265C417 246 419 235 422 230C422 239 422 252 421 265Z" fill="#5B3DF5" />
          <path d="M422 266C427 250 434 242 440 239C433 246 427 254 424 266Z" fill="#4F46E5" />
          <path d="M413 267C406 258 399 254 394 254C401 257 408 262 414 268Z" fill="#6366F1" />
          {/* Pot */}
          <path d="M405 266H433L429 292C428.7 294.2 426.8 296 424.5 296H413.5C411.2 296 409.3 294.2 409 292L405 266Z" fill="#4338CA" />
          <rect x="403" y="263" width="32" height="6" rx="3" fill="#5B3DF5" />
        </g>
      </svg>
    </div>
  )
}

export default HeroIllustration

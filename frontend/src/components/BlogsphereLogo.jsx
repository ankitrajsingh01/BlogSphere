import React, { useId } from 'react'

const BlogsphereLogo = ({ width = 240, height = 64, className = '' }) => {
  const id = useId()

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 310 64"
      width={width}
      height={height}
      className={className}
      fill="none"
      aria-label="Blogsphere Logo"
    >
      <defs>
        {/* Sphere Core Gradient */}
        <radialGradient id={`sphereCore-${id}`} cx="35%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#A5F3FC" />
          <stop offset="25%" stopColor="#38BDF8" />
          <stop offset="65%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#312E81" />
        </radialGradient>

        {/* Glossy Overlay Highlight */}
        <radialGradient id={`gloss-${id}`} cx="30%" cy="25%" r="45%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>

        {/* Orbit Ring Gradient (Cyan to Indigo to Magenta) */}
        <linearGradient id={`ringGrad-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="50%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>

        {/* Outer Ring Glow */}
        <linearGradient id={`ringGlow-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#C084FC" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#F472B6" stopOpacity="0.6" />
        </linearGradient>

        {/* Text Gradient for "sphere" */}
        <linearGradient id={`textGrad-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="45%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>

        {/* Ambient Glow Filter */}
        <filter id={`glow-${id}`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* ICON GROUP (Sphere + Orbital Rings) */}
      <g transform="translate(10, 3)">
        {/* Back portions of orbits to create 3D overlap */}
        <ellipse
          cx="28"
          cy="29"
          rx="25"
          ry="11"
          transform="rotate(-28 28 29)"
          stroke={`url(#ringGrad-${id})`}
          strokeWidth="2.2"
          strokeDasharray="28 22"
          strokeLinecap="round"
          opacity="0.45"
        />
        <ellipse
          cx="28"
          cy="29"
          rx="25"
          ry="11"
          transform="rotate(32 28 29)"
          stroke={`url(#ringGrad-${id})`}
          strokeWidth="2.2"
          strokeDasharray="32 18"
          strokeLinecap="round"
          opacity="0.45"
        />

        {/* Core 3D Sphere */}
        <circle cx="28" cy="29" r="21" fill={`url(#sphereCore-${id})`} filter={`url(#glow-${id})`} />

        {/* Soft Inner Depth Shadow */}
        <circle cx="28" cy="29" r="21" fill="#1E1B4B" opacity="0.15" />

        {/* Glossy Reflection */}
        <circle cx="28" cy="29" r="21" fill={`url(#gloss-${id})`} />

        {/* Sparkling Star Highlight */}
        <path
          d="M 33 19 Q 34.5 21 36 21 Q 34.5 21 34.5 23.5 Q 34.5 21 33 21 Z"
          fill="#FFFFFF"
          opacity="0.95"
        />
        <circle cx="34.5" cy="21" r="1.2" fill="#FFFFFF" />

        {/* Main Front Orbital Ring 1 (Tilted Diagonal) */}
        <ellipse
          cx="28"
          cy="29"
          rx="25"
          ry="11"
          transform="rotate(-28 28 29)"
          stroke={`url(#ringGrad-${id})`}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Main Front Orbital Ring 2 (Intersecting Diagonal) */}
        <ellipse
          cx="28"
          cy="29"
          rx="25"
          ry="11"
          transform="rotate(32 28 29)"
          stroke={`url(#ringGlow-${id})`}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Connected Node Dots (Network / Blog Nodes) */}
        <circle cx="10" cy="22" r="2.8" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1.2" />
        <circle cx="43" cy="21" r="2.5" fill="#FFFFFF" stroke="#F472B6" strokeWidth="1.2" />
        <circle cx="46" cy="37" r="2.2" fill="#FFFFFF" stroke="#22D3EE" strokeWidth="1.2" />
        <circle cx="14" cy="38" r="2" fill="#FFFFFF" stroke="#818CF8" strokeWidth="1" />
      </g>

      {/* TYPOGRAPHY (Blogsphere) */}
      <g transform="translate(74, 43)">
        <text
          fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
          fontSize="36"
          letterSpacing="-0.9"
        >
          <tspan fontWeight="850" fill="#0F172A">
            Blog
          </tspan>
          <tspan fontWeight="750" fill={`url(#textGrad-${id})`}>
            sphere
          </tspan>
        </text>
      </g>
    </svg>
  )
}

export default BlogsphereLogo

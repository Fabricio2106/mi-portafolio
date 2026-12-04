/** Ilustracion principal: cono con tres bochas. Decorativa. */
export default function HeroArt() {
  return (
    <svg className="hero-art-svg" viewBox="0 0 400 480" aria-hidden="true">
      <defs>
        <pattern id="waffle" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="22" height="22" fill="#f2c27b" />
          <path d="M0 0H22M0 0V22" stroke="#d9a04f" strokeWidth="3" />
        </pattern>
      </defs>
      {/* cono */}
      <path d="M118 262 L282 262 L200 458 Z" fill="url(#waffle)" />
      <path d="M118 262 L282 262 L200 458 Z" fill="none" stroke="#d9a04f" strokeWidth="4" strokeLinejoin="round" />
      {/* bocha inferior */}
      <circle cx="200" cy="228" r="84" fill="#E8A0B5" />
      <path d="M116 236 q14 30 28 6 q14 30 28 4 q14 30 28 4 q14 28 28 2 q14 28 28 -2 q14 24 28 -4 q10 -10 4 -34 Z" fill="#d98aa2" />
      <ellipse cx="160" cy="196" rx="14" ry="24" fill="#fff" opacity=".35" transform="rotate(25 160 196)" />
      {/* bocha media */}
      <circle cx="200" cy="154" r="72" fill="#A9C9E8" />
      <path d="M128 160 q12 26 24 4 q12 26 24 4 q12 26 24 2 q12 26 24 0 q12 24 24 -2 q12 20 24 -6 q6 -10 0 -24 Z" fill="#8db5dd" />
      <ellipse cx="166" cy="124" rx="12" ry="20" fill="#fff" opacity=".4" transform="rotate(25 166 124)" />
      {/* bocha superior */}
      <circle cx="200" cy="92" r="58" fill="#ffffff" stroke="#dbe4ee" strokeWidth="2" />
      <path d="M144 98 q10 22 20 4 q10 22 20 4 q10 22 20 2 q10 22 20 0 q10 20 20 -4 q4 -8 0 -22 Z" fill="#e9eff6" />
      <ellipse cx="172" cy="68" rx="10" ry="16" fill="#fff" opacity=".6" transform="rotate(25 172 68)" />
    </svg>
  )
}
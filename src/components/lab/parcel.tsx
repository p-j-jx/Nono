/** Vector artwork for the pricing panel. */
export function Parcel() {
  return (
    <svg aria-hidden viewBox="0 0 260 200" className="pointer-events-none absolute -right-5 -top-2 w-[47%] max-w-60 sm:right-0">
      <defs>
        <linearGradient id="front" x2="1" y2="1">
          <stop stopColor="#fac57d"/><stop offset="1" stopColor="#c78747"/>
        </linearGradient>
        <linearGradient id="side" x2=".8" y2=".3">
          <stop stopColor="#b36e36"/><stop offset="1" stopColor="#995123"/>
        </linearGradient>
        <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 0V4" stroke="#6e3713" opacity=".13"/>
        </pattern>
      </defs>
      <g transform="rotate(-20 130 100)" stroke="#8796ff" fill="none">
        {[55,75,95,115].map(r => <ellipse key={r} cx="130" cy="107" rx={r+38} ry={r/2} opacity=".25"/>)}
        <ellipse cx="130" cy="107" rx="140" ry="52" strokeDasharray="4 6" className="route-orbit"/>
        <circle cx="242" cy="76" r="4" fill="#e2fe67"/>
      </g>
      <g className="parcel-float">
        <g transform="translate(60 23) rotate(8 70 80)">
          <path d="M0 38 77 0 154 34 79 75Z" fill="#ffdb9d"/>
          <path d="M0 38 79 75V155L0 114Z" fill="url(#front)"/>
          <path d="M79 75 154 34V113L79 155Z" fill="url(#side)"/>
          <path d="M0 38 79 75 154 34V113L79 155 0 114Z" fill="url(#hatch)"/>
          <path d="M0 38 79 75 154 34M79 75V155" stroke="#ffe3ad" opacity=".65" fill="none"/>
          <path d="M30 23 48 14 125 50 108 59Z" fill="#667aff"/>
          <path d="M108 59 125 50V78L121 77 118 82 115 81 112 85 108 84Z" fill="#3543c6"/>
          <path d="M38 19 116 54" stroke="#2d32a2" strokeWidth="1.4"/>
          <path d="M8 42 84 3" stroke="#985a2d" opacity=".4"/>
          <g transform="matrix(1 .49 0 1 10 54)">
            <rect width="47" height="41" rx="2" fill="#fffde9"/>
            <path d="M4 6H28M4 10H19M4 15H23M4 18H14" stroke="#19203b" strokeWidth="1.5"/>
            <path d="M4 30H43" stroke="#19203b" strokeWidth="12" strokeDasharray="1 2 1 1 3 1 1 2 2 2"/>
            <path d="M33 16 42 7M33 7H42V16" stroke="#273266" strokeWidth="2" fill="none"/>
          </g>
          <g transform="matrix(1 -.56 0 1 89 128)" fill="none" stroke="#4d280e" strokeWidth="2">
            <path d="M0 10H20M4 7V-6m-4 5 4-5 4 5m7 8V-6m-4 5 4-5 4 5"/>
          </g>
          <path d="M62 55 77 48 88 53 73 61Z" fill="#deff6b"/>
        </g>
      </g>
      <path d="M41 62Q42 51 52 50Q42 49 41 38Q40 49 30 50Q40 51 41 62M219 156Q220 146 229 145Q220 144 219 134Q218 144 209 145Q218 146 219 156" fill="#dcfe6a"/>
    </svg>
  )
}

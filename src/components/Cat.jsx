export function Cat({ size = 220, className = '', showingHeart = true }) {
  return (
    <svg
      viewBox="0 0 260 230"
      width={size}
      height={(size * 230) / 260}
      className={className}
      role="img"
      aria-label="A cute pink cat"
    >
      <defs>
        <linearGradient id="catFur" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#FFF0F6" />
          <stop offset="100%" stopColor="#FFD6E5" />
        </linearGradient>
        <radialGradient id="catGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFC4D6" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFC4D6" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="130" cy="216" rx="86" ry="12" fill="url(#catGlow)" />
      <ellipse cx="130" cy="210" rx="72" ry="9" fill="#F28FB5" opacity="0.16" />

      <g style={{ transformOrigin: '190px 168px' }} className="animate-wiggle">
        <path
          d="M188 176 C 226 176 238 142 218 124"
          stroke="#FFC4D6"
          strokeWidth="22"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M188 176 C 226 176 238 142 218 124"
          stroke="#FFF0F6"
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      <ellipse cx="130" cy="168" rx="66" ry="48" fill="url(#catFur)" stroke="#F28FB5" strokeOpacity="0.35" strokeWidth="2.5" />
      <ellipse cx="98" cy="200" rx="17" ry="11" fill="#FFF7FB" stroke="#F28FB5" strokeOpacity="0.3" strokeWidth="2" />
      <ellipse cx="162" cy="200" rx="17" ry="11" fill="#FFF7FB" stroke="#F28FB5" strokeOpacity="0.3" strokeWidth="2" />

      {/* ears */}
      <path d="M82 76 L72 33 Q70 24 80 29 L118 50 Z" fill="url(#catFur)" stroke="#F28FB5" strokeOpacity="0.4" strokeWidth="2.5" />
      <path d="M178 76 L188 33 Q190 24 180 29 L142 50 Z" fill="url(#catFur)" stroke="#F28FB5" strokeOpacity="0.4" strokeWidth="2.5" />
      <path d="M86 68 L80 44 L104 56 Z" fill="#FFC4D6" />
      <path d="M174 68 L180 44 L156 56 Z" fill="#FFC4D6" />

      <circle cx="130" cy="96" r="56" fill="url(#catFur)" stroke="#F28FB5" strokeOpacity="0.35" strokeWidth="2.5" />

      <g className="animate-blink" style={{ transformOrigin: '130px 92px' }}>
        <ellipse cx="108" cy="92" rx="7" ry="9.5" fill="#642D46" />
        <ellipse cx="152" cy="92" rx="7" ry="9.5" fill="#642D46" />
        <circle cx="110" cy="88" r="2.4" fill="#FFFFFF" />
        <circle cx="154" cy="88" r="2.4" fill="#FFFFFF" />
      </g>

      <ellipse cx="88" cy="112" rx="12" ry="7" fill="#F28FB5" opacity="0.4" />
      <ellipse cx="172" cy="112" rx="12" ry="7" fill="#F28FB5" opacity="0.4" />

      <path d="M130 106 L124 100 L136 100 Z" fill="#F28FB5" />
      <path
        d="M130 107 Q130 116 120 114 M130 107 Q130 116 140 114"
        stroke="#642D46"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />

      <g stroke="#642D46" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round">
        <path d="M76 96 Q58 92 46 96" />
        <path d="M76 104 Q58 106 46 110" />
        <path d="M184 96 Q202 92 214 96" />
        <path d="M184 104 Q202 106 214 110" />
      </g>

      {/* bow */}
      <g transform="translate(88 44) rotate(-12)">
        <ellipse cx="-14" cy="0" rx="15" ry="11" fill="#F28FB5" />
        <ellipse cx="14" cy="0" rx="15" ry="11" fill="#F28FB5" />
        <circle cx="0" cy="0" r="7" fill="#FFC4D6" stroke="#FFF7FB" strokeWidth="1.5" />
      </g>

      {showingHeart && (
        <g className="animate-floaty" style={{ transformOrigin: '210px 80px' }}>
          <path
            d="M212 78 C 204 66 186 72 190 86 C 193 97 212 108 212 108 C 212 108 231 97 234 86 C 238 72 220 66 212 78 Z"
            fill="#F28FB5"
            opacity="0.85"
          />
          <circle cx="198" cy="78" r="2.4" fill="#FFF7FB" opacity="0.8" />
        </g>
      )}
    </svg>
  );
}

export function HeartIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 21s-8.2-5.1-9.7-10A5.3 5.3 0 0 1 12 6.1 5.3 5.3 0 0 1 21.7 11C20.2 15.9 12 21 12 21Z" />
    </svg>
  );
}

export function SparkleIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2.5c.6 4.5 2 5.9 6.5 6.5-4.5.6-5.9 2-6.5 6.5-.6-4.5-2-5.9-6.5-6.5 4.5-.6 5.9-2 6.5-6.5Z" />
      <path d="M18.5 15c.3 2.2 1 2.9 3.2 3.2-2.2.3-2.9 1-3.2 3.2-.3-2.2-1-2.9-3.2-3.2 2.2-.3 2.9-1 3.2-3.2Z" />
    </svg>
  );
}

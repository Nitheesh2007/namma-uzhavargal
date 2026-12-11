export default function AgricultureIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className="rounded-3xl border border-emerald-100 bg-emerald-50/60 p-5 sm:p-7 shadow-sm">
        <svg
          viewBox="0 0 480 380"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full"
          role="img"
          aria-label="Agricultural community illustration showing green farmland, rising sun, and growing crops"
        >
          {/* Soft Sky Backdrop */}
          <rect width="480" height="380" rx="24" fill="#F0FDF4" />

          {/* Sun & Warm Glow */}
          <circle cx="368" cy="96" r="52" fill="#DCFCE7" />
          <circle cx="368" cy="96" r="34" fill="#86EFAC" />
          <circle cx="368" cy="96" r="22" fill="#22C55E" fillOpacity="0.35" />

          {/* Gentle Clouds */}
          <rect x="64" y="64" width="76" height="22" rx="11" fill="#FFFFFF" />
          <rect x="86" y="54" width="44" height="20" rx="10" fill="#FFFFFF" />
          <rect x="190" y="88" width="58" height="16" rx="8" fill="#FFFFFF" fillOpacity="0.85" />

          {/* Distant Hills */}
          <path
            d="M0 245C68 205 134 198 208 228C280 257 345 190 480 225V380H0V245Z"
            fill="#BBF7D0"
          />

          {/* Midground Rolling Fields */}
          <path
            d="M0 272C95 245 186 276 286 254C366 237 424 252 480 268V380H0V272Z"
            fill="#4ADE80"
            fillOpacity="0.45"
          />

          {/* Foreground Cultivated Land */}
          <path
            d="M0 308C125 282 260 322 480 286V380H0V308Z"
            fill="#15803D"
          />
          <path
            d="M0 338C155 315 315 348 480 324V380H0V338Z"
            fill="#14532D"
          />

          {/* Farmland Furrow Lines */}
          <path
            d="M42 356C140 342 238 354 335 346"
            stroke="#22C55E"
            strokeOpacity="0.4"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M110 368C210 356 320 366 432 354"
            stroke="#86EFAC"
            strokeOpacity="0.35"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Farmhouse / Granary */}
          <g transform="translate(70, 186)">
            <rect x="14" y="34" width="76" height="50" rx="4" fill="#FFFFFF" stroke="#166534" strokeWidth="2.5" />
            <path d="M4 38L52 8L100 38H4Z" fill="#166534" />
            <rect x="40" y="54" width="24" height="30" rx="2" fill="#DCFCE7" stroke="#166534" strokeWidth="2" />
            <rect x="22" y="46" width="12" height="12" rx="2" fill="#BBF7D0" />
            <rect x="70" y="46" width="12" height="12" rx="2" fill="#BBF7D0" />
          </g>

          {/* Central Growing Paddy / Sprout Emblem */}
          <g className="animate-gentle-float" transform="translate(208, 134)">
            <circle cx="52" cy="70" r="54" fill="#FFFFFF" stroke="#DCFCE7" strokeWidth="4" />
            <path
              d="M52 104V52M52 52C52 35 37 24 18 24C18 42 32 52 52 52ZM52 52C52 33 67 22 86 22C86 40 72 52 52 52Z"
              stroke="#14532D"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M52 74C42 74 34 68 30 60M52 74C62 74 70 68 74 60"
              stroke="#16A34A"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path d="M32 104H72" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" />
          </g>

          {/* Wheat / Paddy Stalks Right */}
          <g transform="translate(352, 224)">
            <path d="M20 76V16" stroke="#14532D" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="12" cy="28" rx="6" ry="3.5" transform="rotate(-30 12 28)" fill="#16A34A" />
            <ellipse cx="28" cy="24" rx="6" ry="3.5" transform="rotate(30 28 24)" fill="#16A34A" />
            <ellipse cx="12" cy="42" rx="6" ry="3.5" transform="rotate(-30 12 42)" fill="#22C55E" />
            <ellipse cx="28" cy="38" rx="6" ry="3.5" transform="rotate(30 28 38)" fill="#22C55E" />
            <ellipse cx="12" cy="56" rx="6" ry="3.5" transform="rotate(-30 12 56)" fill="#15803D" />
            <ellipse cx="28" cy="52" rx="6" ry="3.5" transform="rotate(30 28 52)" fill="#15803D" />

            <path d="M52 78V26" stroke="#14532D" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="44" cy="38" rx="5.5" ry="3" transform="rotate(-30 44 38)" fill="#22C55E" />
            <ellipse cx="60" cy="34" rx="5.5" ry="3" transform="rotate(30 60 34)" fill="#22C55E" />
            <ellipse cx="44" cy="52" rx="5.5" ry="3" transform="rotate(-30 44 52)" fill="#16A34A" />
            <ellipse cx="60" cy="48" rx="5.5" ry="3" transform="rotate(30 60 48)" fill="#16A34A" />
          </g>
        </svg>
      </div>
    </div>
  );
}

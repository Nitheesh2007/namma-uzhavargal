export default function BrandLogo({ className = 'h-10 w-10', darkText = true, showTagline = false }) {
  return (
    <div className="inline-flex items-center gap-3">
      <div
        className={`flex items-center justify-center rounded-xl bg-emerald-900 text-emerald-200 shadow-sm ring-1 ring-emerald-800/10 ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="h-7 w-7" fill="none">
          <path
            d="M32 48V26M32 26C32 18 24.5 13 15 13C15 22.5 21.5 26 32 26ZM32 26C32 17 39.5 11.5 49 11.5C49 21 42.5 26 32 26Z"
            stroke="currentColor"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 48H44"
            stroke="#BBF7D0"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <p
          className={`text-base font-extrabold tracking-tight sm:text-lg ${
            darkText ? 'text-emerald-950' : 'text-white'
          }`}
        >
          நம்ம உழவர்கள்
        </p>
        <p
          className={`text-[11px] font-bold tracking-[0.14em] uppercase ${
            darkText ? 'text-emerald-700' : 'text-emerald-200'
          }`}
        >
          NAMMA UZHAVARGAL
        </p>
        {showTagline && (
          <p className={`mt-0.5 text-xs ${darkText ? 'text-slate-600' : 'text-emerald-100'}`}>
            ஒன்றிணைவோம்! உழவர்களை உயர்த்துவோம்!
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Decorative original rose illustration (inline SVG, no external images).
 */
export default function Rose({ size = 100, className = '', style }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="rose-outer" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#e4577f" />
          <stop offset="100%" stopColor="#9c2347" />
        </radialGradient>
        <radialGradient id="rose-inner" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#f08aa8" />
          <stop offset="100%" stopColor="#c2365f" />
        </radialGradient>
      </defs>

      {/* leaves */}
      <ellipse cx="22" cy="74" rx="16" ry="7" fill="#6aa57a" transform="rotate(-28 22 74)" />
      <ellipse cx="78" cy="74" rx="16" ry="7" fill="#5b9570" transform="rotate(28 78 74)" />

      {/* petals */}
      <circle cx="50" cy="48" r="34" fill="url(#rose-outer)" />
      <path d="M20 54 C26 78 74 78 80 54" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="50" cy="47" r="24" fill="url(#rose-inner)" />
      <path d="M30 52 C34 68 66 68 70 52" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="50" cy="46" r="14" fill="#e0587f" />
      <path
        d="M41 46 a9 9 0 1 1 9 9 a5.5 5.5 0 1 1 -5.5 -5.5 a2.8 2.8 0 1 1 2.8 2.8"
        fill="none"
        stroke="rgba(255,255,255,.55)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

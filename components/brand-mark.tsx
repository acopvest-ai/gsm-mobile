/**
 * Volber mark: an app-icon squircle in ink, carrying a V drawn as a beam of
 * light that splits into the Spectrum at its base. Decorative: the lockup
 * text names the home link.
 */
export function BrandMark({ className = "brand-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="vb-spectrum" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1d5bff" />
          <stop offset="0.4" stopColor="#7a5cff" />
          <stop offset="0.72" stopColor="#ff4d8d" />
          <stop offset="1" stopColor="#ff9a3c" />
        </linearGradient>
        <linearGradient id="vb-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24242c" />
          <stop offset="1" stopColor="#060609" />
        </linearGradient>
      </defs>
      {/* Squircle body */}
      <path
        d="M20 1.5c11.2 0 18.5 2.6 18.5 18.5S31.2 38.5 20 38.5 1.5 35.9 1.5 20 8.8 1.5 20 1.5Z"
        fill="url(#vb-body)"
      />
      <path
        d="M20 2.2c10.6 0 17.8 2.4 17.8 17.8"
        fill="none"
        stroke="rgb(255 255 255 / 0.22)"
        strokeWidth="0.8"
      />
      {/* The V: white beam on the left, Spectrum on the right */}
      <path d="M11 11.5 20 29" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
      <path
        d="M29 11.5 20 29"
        fill="none"
        stroke="url(#vb-spectrum)"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

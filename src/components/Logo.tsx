export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="10" fill="url(#logo-g)" />
      <path d="M16 24V15" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M16 15c0-4.2 2.7-6.8 7.2-6.8 0 4.4-2.8 6.8-7.2 6.8Z" fill="#fff" />
      <path d="M16 19.4c0-3-2-5-5.4-5 0 3.2 2.1 5 5.4 5Z" fill="#fff" fillOpacity="0.72" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-xl font-extrabold tracking-tight text-ink">Smartroots</span>
    </span>
  );
}

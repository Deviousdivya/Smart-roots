export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="32" height="32" rx="11" fill="var(--sun)" stroke="var(--edge)" strokeWidth="2.5" />
      <path d="M18 27V17" stroke="var(--on-sun)" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M18 17c0-4.6 3-7.4 8-7.4 0 4.8-3.1 7.4-8 7.4Z" fill="var(--brand)" stroke="var(--on-sun)" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M18 21.5c0-3.3-2.2-5.4-6-5.4 0 3.5 2.4 5.4 6 5.4Z" fill="var(--brand)" stroke="var(--on-sun)" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M13.5 27h9" stroke="var(--on-sun)" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-2xl font-bold tracking-tight text-ink">Smartroots</span>
    </span>
  );
}

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" fill="var(--brand)" />
      <path d="M16 25V15" stroke="var(--on-brand)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M16 15c0-4 2.6-6.6 7-6.6 0 4.2-2.7 6.6-7 6.6Z" fill="var(--on-brand)" />
      <path d="M16 19c0-3-2-5-5.4-5 0 3.2 2.1 5 5.4 5Z" fill="var(--on-brand)" opacity="0.75" />
      <path d="M12 25h8" stroke="var(--on-brand)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-xl font-semibold tracking-tight text-ink">Smartroots</span>
    </span>
  );
}

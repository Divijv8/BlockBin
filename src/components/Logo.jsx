// BlockBin mark: four rounded blocks in the brand colors.
export function LogoMark({ className = "w-8 h-8" }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="2" y="2" width="13" height="13" rx="4" fill="#6d5dfc" />
      <rect x="17" y="2" width="13" height="13" rx="6.5" fill="#ff9f1c" />
      <rect x="2" y="17" width="13" height="13" rx="6.5" fill="#3ddc97" />
      <rect x="17" y="17" width="13" height="13" rx="4" fill="#4da3ff" />
    </svg>
  );
}

export default function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="font-display font-bold text-lg tracking-tight">BlockBin</span>
    </span>
  );
}

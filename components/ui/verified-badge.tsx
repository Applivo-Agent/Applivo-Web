/** The small blue tick next to a verified name or email. */
export function VerifiedBadge({ className = "h-4 w-4", label = "Verified" }: { className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} role="img" aria-label={label}>
      <title>{label}</title>
      <path
        fill="#1D9BF0"
        d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
      />
      <path fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" d="m8.4 12.3 2.5 2.5 4.8-5" />
    </svg>
  );
}

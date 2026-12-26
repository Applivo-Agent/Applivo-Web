import { useId } from "react";

/* The Chrome Web Store's shopping bag: the Chrome mark rising from the bottom edge, with the handle slot above it. */
export function StoreIcon({ className = "h-[38px]" }: { className?: string }) {
  const clip = useId();
  return (
    <svg viewBox="0 0 64 55" className={`${className} w-auto shrink-0`} aria-hidden>
      <clipPath id={clip}><path d="M0 0H64V51a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4Z" /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <path d="M0 0H64V55H0Z" fill="#e3e3e3" />
        <rect x="22" y="6" width="20" height="5.5" rx="2.75" fill="#1f1f1f" />
        <g transform="translate(32 50) scale(1.227) translate(-24 -24)">
          <path d="M24 14H43.6A22 22 0 0 0 5.54 12L15.34 29Z" fill="#ea4335" />
          <path d="M32.66 29 22.86 45.97A22 22 0 0 0 43.6 14H24Z" fill="#fbbc04" />
          <path d="M15.34 29 5.54 12A22 22 0 0 0 22.86 45.97L32.66 29Z" fill="#34a853" />
          <circle cx="24" cy="24" r="10" fill="#ffffff" />
          <circle cx="24" cy="24" r="7.8" fill="#4285f4" />
        </g>
      </g>
    </svg>
  );
}

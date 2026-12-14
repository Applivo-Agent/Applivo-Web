import { useId } from "react";
import { Star } from "lucide-react";
import { EXTENSION_STORE, STORE_URL } from "@/lib/extension-store";

const STARS = [1, 2, 3, 4, 5];

/* The Chrome Web Store's shopping bag: the Chrome mark rising from the bottom edge, with the handle slot above it. */
function StoreIcon() {
  const clip = useId();
  return (
    <svg viewBox="0 0 64 55" className="h-[38px] w-auto shrink-0" aria-hidden>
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

function StarRow({ className }: { className: string }) {
  return (
    <span className={`flex w-max gap-1 ${className}`}>
      {STARS.map((n) => <Star key={n} className="h-4 w-4 shrink-0 fill-current" strokeWidth={0} />)}
    </span>
  );
}

/** Chrome Web Store line under the hero. The stars appear only with a real store rating (lib/extension-store.ts). */
export function ChromeStoreBadge() {
  const { rating } = EXTENSION_STORE;
  const badge = (
    <>
      <StoreIcon />
      <span className="text-left">
        <span className="block text-[12px] leading-[1.3] text-zinc-400">{STORE_URL ? "Available in the" : "Coming soon to the"}</span>
        <span className="block text-[16px] font-medium leading-[1.3] tracking-[-0.015em] text-white">Chrome Web Store</span>
      </span>
    </>
  );

  return (
    <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
      {STORE_URL ? (
        <a
          href={STORE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-[12px] transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-400"
        >
          {badge}
        </a>
      ) : (
        <div className="flex items-center gap-3">{badge}</div>
      )}
      {STORE_URL && rating > 0 && (
        <div>
          <span aria-hidden className="relative block w-max">
            <StarRow className="text-zinc-700 [html.light_&]:text-zinc-300" />
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(rating / 5) * 100}%` }}>
              <StarRow className="text-white" />
            </span>
          </span>
          <span className="mt-1 block text-[12.5px] text-zinc-400">{rating.toFixed(1)} out of 5</span>
        </div>
      )}
    </div>
  );
}

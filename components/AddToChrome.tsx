import { STORE_URL } from "@/lib/extension-store";
import Link from "next/link";

/** Chrome's own mark, in its colours. */
export function ChromeIcon({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="2 2 44 44" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d="M24 14H43.6A22 22 0 0 0 5.54 12L15.34 29Z" fill="#ea4335" />
      <path d="M32.66 29 22.86 45.97A22 22 0 0 0 43.6 14H24Z" fill="#fbbc04" />
      <path d="M15.34 29 5.54 12A22 22 0 0 0 22.86 45.97L32.66 29Z" fill="#34a853" />
      <circle cx="24" cy="24" r="10" fill="#ffffff" />
      <circle cx="24" cy="24" r="7.8" fill="#4285f4" />
    </svg>
  );
}

/* Raised, slightly glossy: a light top edge, a gradient and a soft shadow. Written as [box-shadow:..] because globals.css flattens every
 * "shadow-[..]" on light public pages. */
const BASE =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-[10px] font-medium transition-[filter,transform] duration-150 hover:brightness-110 active:translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a1a1aa]";
const LOOK =
  "bg-gradient-to-b from-[#2f2f35] to-[#1b1b1f] text-[#fafafa] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.12),inset_0_0_0_1px_rgba(255,255,255,0.07),0_10px_22px_-12px_rgba(0,0,0,0.9)] [html.light_&]:from-[#ffffff] [html.light_&]:to-[#f3f3f5] [html.light_&]:text-[#0f0f11] [html.light_&]:[box-shadow:inset_0_0_0_1px_rgba(15,15,17,0.1),0_8px_18px_-10px_rgba(15,15,17,0.3)] [html.light_&]:hover:brightness-[0.98]";

/** Goes to the Chrome Web Store once the extension's id is in lib/extension-store.ts. Until then it opens the guide on installing it. */
export function AddToChrome({ className = "" }: { className?: string }) {
  const look = `${BASE} ${LOOK} h-10 gap-2.5 px-5 text-[14px] ${className}`;
  const label = (
    <>
      <ChromeIcon />
      Add to Chrome
    </>
  );
  return STORE_URL ? (
    <a href={STORE_URL} target="_blank" rel="noopener noreferrer" className={look}>{label}</a>
  ) : (
    <Link href="/docs/install-extension" className={look}>{label}</Link>
  );
}

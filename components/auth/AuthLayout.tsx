"use client";

import React from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import Image from "next/image";
import { X } from "lucide-react";

interface AuthLayoutProps {
  heading: string;
  supportingText: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Shows the Sign up / Sign in switch at the top of the card. */
  tab?: "signup" | "signin";
  /** Query string carried across the switch (e.g. ?next=...). */
  tabQuery?: string;
  /** Shows the "Platform in development" badge (off for the admin sign-in). */
  notice?: boolean;
}

export function AuthLayout({
  heading,
  supportingText,
  children,
  footer,
  tab,
  tabQuery,
  notice = true,
}: AuthLayoutProps) {
  return (
    <main className="public-flat min-h-screen w-full max-w-full flex flex-col items-center justify-center bg-[var(--sx-bg-080808)] px-4 py-8 relative overflow-x-hidden overflow-y-auto select-none">
      <div className="absolute right-4 top-4 z-30"><ThemeToggle /></div>
      {/* ── BACKGROUND LAYER SYSTEM: MONOCHROME SOFT PLANETARY HORIZON & GLOW ── */}
      <div className="auth-bg fixed inset-0 overflow-hidden pointer-events-none select-none z-0 bg-[var(--sx-bg-080808)]">
        {/* Layer 1: Restrained ambient grayscale glow centered behind auth card */}
        <div
          className="absolute pointer-events-none"
          style={{
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "880px",
            maxWidth: "96vw",
            height: "500px",
            background:
              "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(255, 255, 255, 0.09) 0%, rgba(180, 180, 185, 0.04) 35%, rgba(60, 60, 65, 0.01) 65%, transparent 82%)",
            filter: "blur(50px)",
          }}
        />

        {/* Layer 2: Soft core illumination separating card from background */}
        <div
          className="absolute pointer-events-none"
          style={{
            top: "52%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "560px",
            maxWidth: "90vw",
            height: "340px",
            background:
              "radial-gradient(ellipse 55% 45% at 50% 50%, rgba(255, 255, 255, 0.13) 0%, rgba(160, 160, 165, 0.05) 45%, transparent 75%)",
            filter: "blur(35px)",
          }}
        />
      </div>

      {/* ── AUTH CARD ── */}
      <div className="relative z-10 w-full max-w-[372px]">
        <div className="relative overflow-hidden rounded-[22px] border border-[#ffffff]/[0.07] bg-[linear-gradient(160deg,#212124_0%,#1a1a1c_50%,#151517_100%)] p-5 shadow-[0_40px_100px_-24px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-6 [html.light_&]:border-[#0f0f11]/[0.08] [html.light_&]:bg-[linear-gradient(160deg,#ffffff_0%,#fafafa_55%,#f4f4f5_100%)] [html.light_&]:shadow-[0_40px_100px_-30px_rgba(15,15,17,0.25),inset_0_1px_0_rgba(255,255,255,1)]">
          <div aria-hidden className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.16),transparent_62%)] [html.light_&]:bg-[radial-gradient(circle,rgba(15,15,17,0.04),transparent_65%)]" />

          <div className="relative flex items-center justify-between">
            {tab ? (
              <div className="inline-flex rounded-full border border-[#ffffff]/[0.06] bg-[#0b0b0c] p-1 shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)] [html.light_&]:border-[#0f0f11]/[0.06] [html.light_&]:bg-[#ececee] [html.light_&]:shadow-[inset_0_1px_2px_rgba(15,15,17,0.08)]">
                {([
                  ["signup", "Sign up", "/register"],
                  ["signin", "Sign in", "/login"],
                ] as const).map(([key, label, href]) => (
                  <Link
                    key={key}
                    href={href + (tabQuery ?? "")}
                    aria-current={tab === key ? "page" : undefined}
                    className={
                      tab === key
                        ? "flex h-8 items-center rounded-full bg-[#29292c] px-3.5 text-[13px] font-medium text-[#f4f4f5] shadow-[0_1px_2px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)] [html.light_&]:bg-[#ffffff] [html.light_&]:text-[#18181b] [html.light_&]:shadow-[0_1px_3px_rgba(15,15,17,0.12)]"
                        : "flex h-8 items-center rounded-full px-3.5 text-[13px] font-medium text-[#8a8a90] transition-colors hover:text-[#d4d4d8] [html.light_&]:text-[#71717a] [html.light_&]:hover:text-[#27272a]"
                    }
                  >
                    {label}
                  </Link>
                ))}
              </div>
            ) : (
              <Link href="/" aria-label="Applivo home">
                <Image src="/logo.webp" alt="Applivo" width={32} height={32} className="h-8 w-8 object-contain" priority />
              </Link>
            )}
            <Link
              href="/"
              aria-label="Close"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ffffff]/[0.1] text-[#d4d4d8] transition-colors hover:bg-[#ffffff]/[0.14] [html.light_&]:bg-[#0f0f11]/[0.05] [html.light_&]:text-[#3f3f46] [html.light_&]:hover:bg-[#0f0f11]/[0.09]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
          </div>

          <div className="relative mt-5">
            <h1 className="text-[20px] font-semibold tracking-[-0.025em] text-[#f4f4f5] [html.light_&]:text-[#18181b]">{heading}</h1>
            {!tab && supportingText && <p className="mt-1 text-[12.5px] leading-[1.55] text-[#8a8a90] [html.light_&]:text-[#71717a]">{supportingText}</p>}
          </div>

          {notice && <div className="relative mt-3 inline-flex items-center gap-2 rounded-full border border-[#ffffff]/[0.08] bg-[#ffffff]/[0.04] px-2.5 py-1 [html.light_&]:border-[#0f0f11]/[0.08] [html.light_&]:bg-[#0f0f11]/[0.03]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#a1a1aa] opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#d4d4d8] [html.light_&]:bg-[#52525b]" />
            </span>
            <span className="text-[11.5px] text-[#a1a1aa] [html.light_&]:text-[#52525b]">Platform in development · Access opening soon</span>
          </div>}


          <div className="relative mt-4 space-y-2.5">{children}</div>

          {footer && (
            <div className="relative mt-4 text-center text-[12px] text-[#8a8a90] [html.light_&]:text-[#71717a]">{footer}</div>
          )}
        </div>
      </div>
    </main>
  );
}

/* ── SHARED FIELD AND BUTTON STYLES ── */

export const AUTH_INPUT =
  "w-full h-10 px-3.5 rounded-[9px] bg-[#ffffff]/[0.06] border border-[#ffffff]/[0.06] text-[13.5px] text-[#f4f4f5] placeholder:text-[#6b6b72] outline-none transition-colors focus:border-[#ffffff]/[0.22] focus:bg-[#ffffff]/[0.06] [html.light_&]:bg-[#0f0f11]/[0.03] [html.light_&]:border-[#0f0f11]/[0.1] [html.light_&]:text-[#18181b] [html.light_&]:placeholder:text-[#a1a1aa] [html.light_&]:focus:border-[#0f0f11]/[0.3] [html.light_&]:focus:bg-[#ffffff]";

export const AUTH_PRIMARY =
  "w-full h-10 flex items-center justify-center gap-2 rounded-[9px] bg-[linear-gradient(180deg,#ffffff,#e4e4e7)] text-[#0a0a0a] text-[13.5px] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.4)] transition-all hover:brightness-[1.04] active:scale-[0.99] disabled:opacity-50 [html.light_&]:bg-[linear-gradient(180deg,#2a2a2e,#0f0f11)] [html.light_&]:text-[#ffffff] [html.light_&]:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_1px_2px_rgba(15,15,17,0.2)]";

/* ── SOCIAL AUTH BUTTONS & DIVIDER ── */

export function GoogleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.15z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.27 21.36 7.35 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.17 0 9.97 0 12s.46 3.83 1.26 5.42l4.02-3.15z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.27 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
      />
    </svg>
  );
}

export function SocialButtons({
  onGoogleClick,
  googleLoading = false,
  compact = false,
}: {
  onGoogleClick: () => void;
  googleLoading?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-3">
      <button
        type="button"
        onClick={onGoogleClick}
        disabled={googleLoading}
        className="w-full h-10 flex items-center justify-center gap-2 rounded-[9px] bg-[#ffffff]/[0.06] border border-[#ffffff]/[0.06] text-[#e4e4e7] text-[13px] font-medium transition-all hover:bg-[#ffffff]/[0.08] active:scale-[0.99] disabled:opacity-50 [html.light_&]:bg-[#ffffff] [html.light_&]:border-[#0f0f11]/[0.1] [html.light_&]:text-[#18181b] [html.light_&]:hover:bg-[#f4f4f5]"
      >
        <GoogleIcon className="w-4 h-4 shrink-0" />
        <span>Google</span>
      </button>
    </div>
  );
}

export function AuthDivider({ text = "OR SIGN IN WITH" }: { text?: string }) {
  return (
    <div className="flex items-center gap-3 py-1">
      <span className="h-px flex-1 bg-[#ffffff]/[0.08] [html.light_&]:bg-[#0f0f11]/[0.08]" />
      <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#6b6b72] [html.light_&]:text-[#a1a1aa]">{text}</span>
      <span className="h-px flex-1 bg-[#ffffff]/[0.08] [html.light_&]:bg-[#0f0f11]/[0.08]" />
    </div>
  );
}

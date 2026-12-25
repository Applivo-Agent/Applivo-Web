"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { siGithub } from "simple-icons";

interface FooterProps {
  showCta?: boolean;
  className?: string;
}

interface FooterColumn {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "How it works", href: "/#workflow" },
      { label: "Pricing", href: "/pricing" },
      { label: "Integrations", href: "/integrations" },
      { label: "Browser extension", href: "/docs/install-extension" },
      { label: "Supported sites", href: "/docs/supported-sites" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Docs", href: "/docs" },
      { label: "Getting started", href: "/docs/quick-start" },
      { label: "Blog", href: "/blog" },
      { label: "Gallery", href: "/gallery" },
      { label: "Changelog", href: "/docs/changelog" },
      { label: "FAQ", href: "/docs/faq" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "Billing FAQ", href: "/docs/billing-faq" },
      { label: "Usage limits", href: "/docs/usage-limits" },
      { label: "Extension help", href: "/docs/extension-troubleshooting" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/docs/privacy-policy" },
      { label: "Terms of Use", href: "/docs/terms-of-use" },
      { label: "Security & privacy", href: "/docs/security-and-privacy" },
      { label: "Extension permissions", href: "/docs/extension-permissions-privacy" },
    ],
  },
];

const SOCIAL = [
  { label: "Applivo on X", href: "https://x.com/applivo_agent", path: "M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.34l4.37 5.78L17.75 3Zm-1.08 16.18h1.7L7.4 4.73H5.58l11.09 14.45Z" },
  { label: "Applivo on LinkedIn", href: "https://www.linkedin.com/company/applivo-agent/", path: "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" },
  { label: "Applivo on Instagram", href: "https://www.instagram.com/applivo.in/", path: "M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.86 5.86 0 0 0-2.13 1.38A5.86 5.86 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.72 1.46 1.38 2.13a5.86 5.86 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.86 5.86 0 0 0 2.13-1.38 5.86 5.86 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.86 5.86 0 0 0-1.38-2.13A5.86 5.86 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z" },
  { label: "Applivo on GitHub", href: "https://github.com/Applivo-Agent", path: siGithub.path },
];

export function Footer({ showCta = false, className = "" }: FooterProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem("applivo_token")));
  }, []);

  return (
    <div className={`w-full bg-[var(--sx-bg-0a0a0a)] text-white ${className}`}>
      {/* ── FINAL CTA SECTION (KILO-INSPIRED) ──────────────── */}
      {showCta && (
        <section className="relative w-full py-20 md:py-28 px-5 md:px-8 overflow-hidden bg-[var(--sx-bg-0a0a0a)] border-t border-white/[0.04]">
          {/* Subtle ambient lighting consistent with landing page */}
          <div
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05),transparent_65%)] pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-4xl mx-auto text-center">
            <h2 className="k-h2 text-[26px] sm:text-[28px] md:text-[32px] font-semibold tracking-tight text-white leading-[1.2]">
              Make your next<br className="hidden sm:inline" /> career move.
            </h2>
            <p className="mt-3.5 text-[14.5px] sm:text-[15.5px] text-zinc-400 max-w-xl mx-auto leading-relaxed">
              Find relevant opportunities, prepare stronger applications, and manage your job search with Applivo.
            </p>
            <div className="mt-8 flex justify-center">
              <Link
                href={isLoggedIn ? "/dashboard" : "/register"}
                className="inline-flex items-center justify-center px-7 py-3 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-sm transition-all duration-200 shadow-[0_4px_24px_rgba(255,255,255,0.18)] hover:scale-[1.02] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/40"
              >
                Get started
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── FOUR-COLUMN FOOTER & WATERMARK ──────────────────── */}
      <footer className="site-footer relative border-t border-white/[0.06] pt-14 md:pt-16 pb-8 px-5 md:px-8 overflow-hidden">
        <div className="max-w-[1200px] mx-auto w-full">
          {/* Brand column + link columns */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 pb-14 md:pb-16 lg:grid-cols-[1.5fr_repeat(4,1fr)] lg:gap-x-10">
            <div className="col-span-2 lg:col-span-1">
              <Link href="/" className="inline-flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/40 rounded">
                <Image src="/logo.webp" alt="" loading="eager" width={24} height={24} className="h-6 w-6 object-contain" />
                <span className="brand-name text-white">Applivo</span>
              </Link>
              <p className="mt-4 max-w-[290px] text-[13px] leading-[1.6] text-zinc-400">
                Auto apply to internships 25x faster. Applivo finds your matches, writes the answers and fills the form for you.
              </p>
            </div>
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="mb-4 text-[12.5px] font-medium text-zinc-500">{col.title}</h3>
                <ul className="space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block rounded text-[13px] font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/40"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="inline-block rounded text-[13px] font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/40"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Oversized wordmark that fades into the background */}
          <div className="pointer-events-none relative -mb-[2vw] select-none overflow-hidden" aria-hidden="true">
            <span
              className="footer-bigmark block text-center text-[22vw] font-medium leading-[0.92] tracking-[-0.055em] text-transparent bg-clip-text bg-[linear-gradient(to_bottom,rgba(255,255,255,0.30)_0%,rgba(255,255,255,0.12)_55%,rgba(255,255,255,0)_92%)] [html.light_&]:bg-[linear-gradient(to_bottom,rgba(24,24,27,0.20)_0%,rgba(24,24,27,0.08)_55%,rgba(24,24,27,0)_92%)] xl:text-[300px]"
            >
              Applivo
            </span>
          </div>

          {/* Bottom bar: copyright left, social icons right */}
          <div className="relative flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 sm:flex-row">
            <p className="text-[12.5px] text-zinc-500">© 2026 Applivo. All rights reserved.</p>
            <div className="flex items-center gap-4">
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="rounded text-zinc-500 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/40"
                >
                  <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill="currentColor" aria-hidden="true"><path d={s.path} /></svg>
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Footer;

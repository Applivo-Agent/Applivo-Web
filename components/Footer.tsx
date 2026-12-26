"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ZdrBadge } from "@/components/ZdrBadge";
import Image from "next/image";
import { SocialLinks } from "@/components/SocialLinks";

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
              <ZdrBadge className="mt-6" />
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
            <SocialLinks />
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Footer;

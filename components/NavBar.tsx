"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Menu, X, ChevronDown, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { ThemeToggle } from "@/components/theme-toggle";

/* ─── NAV DATA ───────────────────────────────────────────── */
type MenuItem = { label: string; sub: string; href: string; offer?: string };
type MenuCard = { title: string; cta: string; href: string; image: string };
type NavEntry =
  | { kind: "link"; label: string; href: string; authOnly?: boolean; offer?: string }
  | { kind: "menu"; label: string; columns: { title: string; items: MenuItem[] }[]; card?: MenuCard };

const NAV: NavEntry[] = [
  { kind: "link", label: "Dashboard", href: "/dashboard", authOnly: true },
  {
    kind: "menu",
    label: "Product",
    columns: [
      {
        title: "Product",
        items: [
          { label: "How it works", sub: "From listing to tracked application", href: "/#workflow" },
          { label: "Features", sub: "Matching, drafting and tracking", href: "/#features" },
          { label: "Integrations", sub: "Job sources and tools", href: "/#integrations" },
          { label: "Pricing", sub: "₹0 for 7 days, then ₹199 a month", href: "/pricing", offer: "Free trial" },
        ],
      },
    ],
  },
  { kind: "link", label: "Pricing", href: "/pricing", offer: "Free trial" },
  { kind: "link", label: "Docs", href: "/docs" },
  {
    kind: "menu",
    label: "Resources",
    columns: [
      {
        title: "Resources",
        items: [
          { label: "Getting started", sub: "Set up in minutes", href: "/docs/quick-start" },
          { label: "FAQ", sub: "Common questions", href: "/docs/faq" },
          { label: "Blog", sub: "Latest insights", href: "/blog" },
          { label: "Gallery", sub: "Films, posters and clips", href: "/gallery" },
        ],
      },
      {
        title: "Company",
        items: [
          { label: "Contact", sub: "Get in touch", href: "/contact" },
          { label: "Privacy Policy", sub: "How we handle data", href: "/docs/privacy-policy" },
          { label: "Terms of Use", sub: "Legal terms of use", href: "/docs/terms-of-use" },
        ],
      },
    ],
    card: { title: "What's new", cta: "Learn more", href: "/blog", image: "/menu/wave-1.jpg" },
  },
  { kind: "link", label: "Contact", href: "/contact" },
];

/* Flat list for the mobile menu. */
const MOBILE_LINKS = NAV.flatMap((e) =>
  e.kind === "link" ? [{ label: e.label, href: e.href, authOnly: e.authOnly, offer: e.offer }] : e.columns.flatMap((c) => c.items.map((i) => ({ label: i.label, href: i.href, authOnly: false, offer: i.offer })))
).filter((l, i, a) => a.findIndex((x) => x.href === l.href) === i);

function OfferTag({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <span className={`rounded-full bg-gradient-to-b from-white/[0.02] to-white/[0.08] px-[7px] text-[10.5px] font-medium leading-[18px] text-white ring-1 ring-inset ring-white/[0.09] ${className}`}>
      {children}
    </span>
  );
}

function MegaMenu({ entry, onNavigate }: { entry: Extract<NavEntry, { kind: "menu" }>; onNavigate: () => void }) {
  return (
    <div className="flex overflow-hidden rounded-[14px] border border-white/[0.08] bg-[var(--sx-bg-0d0d10)] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)] [html.light_&]:bg-[#fafafa] [html.light_&]:shadow-[0_24px_50px_-24px_rgba(24,24,27,0.25)]">
      {entry.columns.map((col) => (
        <div key={col.title} className="w-[230px] border-r border-white/[0.08] px-5 py-5 last:border-r-0">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.04em] text-[#71717a]">{col.title}</p>
          <ul className="space-y-1">
            {col.items.map((it) => (
              <li key={it.label}>
                <Link href={it.href} onClick={onNavigate} className="group block rounded-md py-1.5">
                  <span className="block text-[13.5px] font-medium text-[var(--sx-tx-f5f5f5)] transition-colors group-hover:text-white">{it.label}</span>
                  <span className="block text-[12.5px] text-[#8b8b93] [html.light_&]:text-[#8a8a8f]">{it.sub}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {entry.card && (
      <Link href={entry.card.href} onClick={onNavigate} className="group block w-[236px] p-3">
        <span className="relative flex h-[200px] items-center justify-center overflow-hidden rounded-[8px]">
          <Image src={entry.card.image} alt="" fill sizes="220px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
          <span className="relative text-[15px] font-medium text-[#ffffff] [text-shadow:0_1px_12px_rgba(0,0,0,0.6)]">{entry.card.title}</span>
        </span>
        <span className="mt-3 flex items-center gap-1.5 px-1 font-mono text-[11.5px] uppercase tracking-[0.04em] text-[var(--sx-tx-f5f5f5)]">
          {entry.card.cta}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
      )}
    </div>
  );
}

type NavBarProps = {
  sidebarOffset?: boolean;
};

export function NavBar({ sidebarOffset = false }: NavBarProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading, logout } = useAuth();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const closeTimer = useRef<number | null>(null);
  const showMenu = (label: string) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpenMenu(label);
  };
  const hideMenu = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 140);
  };

  useEffect(() => { setMenuOpen(false); setOpenMenu(null); }, [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  useEffect(() => {
    if (!openMenu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenMenu(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openMenu]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header
      className={`fixed top-0 ${sidebarOffset ? "left-[17rem]" : "left-0"} right-0 z-[70] k-header transition-all duration-300 ${
        scrolled ? "shadow-[0_1px_0_rgba(255,255,255,0.06)]" : ""
      }`}
    >
      <div className="k-container flex items-center justify-between h-[54px] md:h-[60px]">

        {/* Logo — left */}
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <Image src="/logo.webp" alt="Applivo" width={32} height={32} className="rounded-lg object-contain" priority />
          <span className="brand-name text-white">Applivo</span>
        </Link>

        {/* Nav links — center */}
        <nav className="hidden lg:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
          {NAV.filter((e) => e.kind === "menu" || !e.authOnly || (!isLoading && isAuthenticated)).map((e) =>
            e.kind === "link" ? (
              <Link key={e.label} href={e.href} className="k-navlink inline-flex items-center gap-1.5 whitespace-nowrap">
                {e.label}
                {/* New visitors only, and only where the bar has room for it. */}
                {e.offer && !isLoading && !isAuthenticated && <OfferTag className="hidden min-[1120px]:inline-block">{e.offer}</OfferTag>}
              </Link>
            ) : (
              <div key={e.label} className="relative" onMouseEnter={() => showMenu(e.label)} onMouseLeave={hideMenu}>
                <button
                  type="button"
                  className={`k-navlink inline-flex items-center gap-1 ${openMenu === e.label ? "!text-[var(--sx-tx-f5f5f5)]" : ""}`}
                  aria-expanded={openMenu === e.label}
                  aria-haspopup="true"
                  onClick={() => (openMenu === e.label ? setOpenMenu(null) : showMenu(e.label))}
                >
                  {e.label}
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${openMenu === e.label ? "rotate-180" : ""}`} />
                </button>
                {openMenu === e.label && (
                  <div className="absolute left-1/2 top-full z-[80] -translate-x-1/2 pt-3">
                    <MegaMenu entry={e} onNavigate={() => setOpenMenu(null)} />
                  </div>
                )}
              </div>
            )
          )}
        </nav>

        {/* CTA — right */}
        <div className="flex items-center gap-3 shrink-0">
          <ThemeToggle />
          {!isLoading && isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:block k-navlink"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:block k-navlink"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="k-pill-light"
              >
                Sign up
              </Link>
            </>
          )}
          <button
            type="button"
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-zinc-300 hover:text-white"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

      </div>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Mobile" className="lg:hidden border-t border-white/[0.06] bg-[color-mix(in_srgb,var(--sx-bg-0a0a0a)_95%,transparent)] backdrop-blur-xl">
          <div className="k-container flex flex-col py-3">
            {MOBILE_LINKS.filter((l) => !l.authOnly || (!isLoading && isAuthenticated)).map((l) => (
              <Link key={l.label} href={l.href} onClick={() => setMenuOpen(false)} className="flex h-11 items-center text-[length:var(--fs-heading)] text-zinc-300 hover:text-white">
                {l.label}
                {l.offer && !isLoading && !isAuthenticated && <OfferTag className="ml-2.5">{l.offer}</OfferTag>}
              </Link>
            ))}
            {!isLoading && !isAuthenticated && (
              <Link href="/login" onClick={() => setMenuOpen(false)} className="flex h-11 items-center text-[length:var(--fs-heading)] text-zinc-300 hover:text-white">Log in</Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

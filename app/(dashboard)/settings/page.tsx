"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bell, BookOpen, Briefcase, Database, FileText, Link2, Palette, Puzzle, Search, Settings2, Shield, User, X, type LucideIcon,
} from "lucide-react";
import { SettingsProvider } from "@/lib/settings-context";
import { SaveStatus } from "@/components/settings/save-status";
import { PageHeading } from "@/components/settings/controls";
import { ExtensionPanelBody } from "@/components/settings/extension-panel";
import { CATEGORIES, searchSettings, type CategoryId } from "@/components/settings/registry";
import { cn } from "@/lib/utils";
import { GeneralSection } from "./_sections/general";
import { AccountSection } from "./_sections/account";
import { AppearanceSection } from "./_sections/appearance";
import { NotificationsSection } from "./_sections/notifications";
import { PrivacySecuritySection } from "./_sections/privacy-security";
import { JobPreferencesSection } from "./_sections/job-preferences";
import { AutofillSection } from "./_sections/autofill";
import { IntegrationsSection } from "./_sections/integrations";
import { DataExportSection } from "./_sections/data-export";
import { HelpSection } from "./_sections/help";

const NAV_ICONS: Record<CategoryId, LucideIcon> = {
  general: Settings2, appearance: Palette, notifications: Bell, account: User, privacy: Shield, data: Database,
  "job-preferences": Briefcase, autofill: FileText, extension: Puzzle, integrations: Link2, help: BookOpen,
};

const IDS = CATEGORIES.map((c) => c.id) as string[];

function readUrl(): { tab: CategoryId; focus: string | null } {
  const q = new URLSearchParams(window.location.search);
  const tab = q.get("tab");
  return { tab: (IDS.includes(tab ?? "") ? tab : "general") as CategoryId, focus: q.get("focus") };
}

export default function SettingsPage() {
  const [tab, setTab] = useState<CategoryId>("general");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const focusRef = useRef<string | null>(null);
  const navRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const goTo = useCallback((next: string, focus?: string) => {
    const id = (IDS.includes(next) ? next : "general") as CategoryId;
    focusRef.current = focus ?? null;
    setTab(id);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", id);
    if (focus) url.searchParams.set("focus", focus); else url.searchParams.delete("focus");
    window.history.pushState({}, "", url.toString());
  }, []);

  useEffect(() => {
    const read = () => { const u = readUrl(); focusRef.current = u.focus; setTab(u.tab); };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  // After a search result is chosen: scroll to the setting and highlight it briefly (it may render a moment later, so retry).
  useEffect(() => {
    const id = focusRef.current;
    if (!id) return;
    let tries = 0;
    const t = window.setInterval(() => {
      const el = document.querySelector<HTMLElement>(`[data-setting-id="${CSS.escape(id)}"]`);
      if (el || ++tries > 25) {
        window.clearInterval(t);
        if (el) {
          el.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
          el.classList.add("setting-flash");
          window.setTimeout(() => el.classList.remove("setting-flash"), 1800);
        }
        focusRef.current = null;
      }
    }, 80);
    return () => window.clearInterval(t);
  }, [tab]);

  // Switching category starts it at the top (unless a search result is being opened), so the menu never jumps between
  // scroll positions. On small screens the menu is a sideways row: scroll only that row, never the page.
  useEffect(() => {
    if (!focusRef.current) { window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); document.querySelector("main")?.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }
    const btn = navRefs.current[tab];
    const row = btn?.parentElement?.parentElement;
    if (btn && row && row.scrollWidth > row.clientWidth) row.scrollLeft = btn.offsetLeft - row.clientWidth / 2 + btn.offsetWidth / 2;
  }, [tab]);

  // Reserve the scrollbar's space so short and long categories don't shift the page sideways.
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.scrollbarGutter;
    html.style.scrollbarGutter = "stable";
    return () => { html.style.scrollbarGutter = prev; };
  }, []);

  const results = useMemo(() => searchSettings(query), [query]);
  useEffect(() => setCursor(0), [query]);
  const pick = (i: number) => { const r = results[i]; if (!r) return; goTo(r.tab, r.anchor); setQuery(""); setOpen(false); };

  const current = CATEGORIES.find((c) => c.id === tab) ?? CATEGORIES[0];

  const onNavKey = (e: React.KeyboardEvent, i: number) => {
    const move = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : e.key === "Home" ? -99 : e.key === "End" ? 99 : 0;
    if (!move) return;
    e.preventDefault();
    const next = move === -99 ? CATEGORIES[0] : move === 99 ? CATEGORIES[CATEGORIES.length - 1] : CATEGORIES[(i + move + CATEGORIES.length) % CATEGORIES.length];
    goTo(next.id);
    navRefs.current[next.id]?.focus();
  };

  const groups = CATEGORIES.reduce<{ name: string; items: typeof CATEGORIES }[]>((acc, c) => {
    const g = acc.find((x) => x.name === c.group);
    if (g) g.items.push(c); else acc.push({ name: c.group, items: [c] });
    return acc;
  }, []);

  return (
    <SettingsProvider>
      <div className="dash-page w-full min-w-0 pb-16">
        <div className="mx-auto grid w-full max-w-[1120px] gap-8 lg:grid-cols-[216px_minmax(0,1fr)] lg:gap-12">
          {/* Left: settings menu, grouped. Stays fixed while the page scrolls (on short windows its list scrolls
              inside it). Becomes a sideways-scrolling row on small screens. */}
          <aside className="min-w-0 lg:sticky lg:top-[calc(var(--app-header-h)+17px)] lg:flex lg:max-h-[calc(100vh-var(--app-header-h)-130px)] lg:flex-col lg:self-start">
            <h1 className="mb-3 px-2 text-[15px] font-semibold tracking-tight text-white">Settings</h1>
            <div className="mb-4">
            <div className="relative w-full">
              <label className="sr-only" htmlFor="settings-search">Search settings</label>
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" aria-hidden />
              <input
                id="settings-search" role="combobox" aria-expanded={open && query.length > 0} aria-controls="settings-results" aria-autocomplete="list"
                value={query} placeholder="Search settings" autoComplete="off"
                onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
                onFocus={() => setOpen(true)} onBlur={() => window.setTimeout(() => setOpen(false), 120)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => Math.min(c + 1, Math.max(results.length - 1, 0))); }
                  else if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
                  else if (e.key === "Enter") { e.preventDefault(); pick(cursor); }
                  else if (e.key === "Escape") { setQuery(""); setOpen(false); }
                }}
                className="h-8 w-full rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset,transparent)] pl-8 pr-8 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-[var(--app-border-emph,#a1a1aa)] focus:outline-none"
              />
              {query && <button type="button" aria-label="Clear search" onMouseDown={(e) => e.preventDefault()} onClick={() => setQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"><X className="h-3.5 w-3.5" /></button>}
              {open && query.trim() && (
                <ul id="settings-results" role="listbox" className="absolute left-0 top-[calc(100%+6px)] w-[min(340px,90vw)] z-30 overflow-hidden rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-menu)] shadow-[var(--shadow-float)]">
                  {results.length === 0 ? (
                    <li className="px-3.5 py-3 text-[13px] text-zinc-400">No settings match &ldquo;{query.trim()}&rdquo;. Try &ldquo;theme&rdquo;, &ldquo;password&rdquo; or &ldquo;extension&rdquo;.</li>
                  ) : results.map((r, i) => (
                    <li key={`${r.tab}-${r.anchor}-${i}`} role="option" aria-selected={i === cursor}>
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(i)} onMouseEnter={() => setCursor(i)}
                        className={cn("flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left", i === cursor && "bg-[var(--app-active)]")}>
                        <span className="text-[13px] text-white">{r.label}</span>
                        <span className="shrink-0 text-[11.5px] text-zinc-400">{CATEGORIES.find((c) => c.id === r.tab)?.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            </div>
            <nav aria-label="Settings categories" className="no-scrollbar lg:min-h-0 lg:overflow-y-auto">
              <div role="tablist" aria-orientation="vertical" className="no-scrollbar relative flex gap-1 overflow-x-auto lg:flex-col lg:gap-0 lg:overflow-visible">
                {groups.map((g) => (
                  <div key={g.name} className="contents lg:mb-4 lg:block">
                    <p className="hidden px-2 pb-1.5 text-[11px] font-medium text-zinc-500 lg:block">{g.name}</p>
                    {g.items.map((c) => {
                      const i = CATEGORIES.indexOf(c);
                      const active = c.id === tab;
                      const Icon = NAV_ICONS[c.id];
                      return (
                        <button
                          key={c.id} ref={(el) => { navRefs.current[c.id] = el; }} role="tab" type="button" id={`settings-tab-${c.id}`} aria-selected={active} aria-controls="settings-panel" tabIndex={active ? 0 : -1}
                          onClick={() => goTo(c.id)} onKeyDown={(e) => onNavKey(e, i)}
                          className={cn(
                            "!outline-none flex h-8 w-auto shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md px-2 text-left text-[13px] transition-colors lg:w-full",
                            active ? "bg-[var(--app-active)] font-medium text-white" : "text-zinc-400 hover:bg-[var(--app-hover)] hover:text-zinc-100"
                          )}
                        >
                          <Icon className={cn("h-[15px] w-[15px] shrink-0", active ? "text-zinc-200" : "text-zinc-500")} strokeWidth={1.75} aria-hidden />
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </nav>
          </aside>

          {/* Right: the chosen category */}
          <main id="settings-panel" role="tabpanel" aria-labelledby={`settings-tab-${tab}`} className="w-full min-w-0 max-w-[760px]">
            <PageHeading title={current.label} description={current.description} right={<SaveStatus />} />
            {tab === "general" && <GeneralSection />}
            {tab === "account" && <AccountSection />}
            {tab === "appearance" && <AppearanceSection />}
            {tab === "notifications" && <NotificationsSection />}
            {tab === "privacy" && <PrivacySecuritySection />}
            {tab === "job-preferences" && <JobPreferencesSection />}
            {tab === "autofill" && <AutofillSection />}
            {tab === "extension" && <ExtensionPanelBody />}
            {tab === "integrations" && <IntegrationsSection goTo={goTo} />}
            {tab === "data" && <DataExportSection />}
            {tab === "help" && <HelpSection />}
          </main>
        </div>
      </div>
    </SettingsProvider>
  );
}

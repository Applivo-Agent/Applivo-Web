"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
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
import { AiPreferencesSection } from "./_sections/ai-preferences";
import { IntegrationsSection } from "./_sections/integrations";
import { BillingSection } from "./_sections/billing";
import { DataExportSection } from "./_sections/data-export";
import { ShortcutsSection } from "./_sections/shortcuts";
import { HelpSection } from "./_sections/help";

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

  useEffect(() => {
    navRefs.current[tab]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "auto" });
  }, [tab]);

  const results = useMemo(() => searchSettings(query), [query]);
  useEffect(() => setCursor(0), [query]);
  const pick = (i: number) => { const r = results[i]; if (!r) return; goTo(r.tab, r.anchor); setQuery(""); setOpen(false); };

  const current = CATEGORIES.find((c) => c.id === tab) ?? CATEGORIES[0];

  const onNavKey = (e: React.KeyboardEvent, i: number) => {
    const move = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : e.key === "Home" ? -99 : e.key === "End" ? 99 : 0;
    if (!move) return;
    e.preventDefault();
    const next = move === -99 ? CATEGORIES[0] : move === 99 ? CATEGORIES[CATEGORIES.length - 1] : CATEGORIES[(i + move + CATEGORIES.length) % CATEGORIES.length];
    goTo(next.id);
    navRefs.current[next.id]?.focus();
  };

  return (
    <SettingsProvider>
      <div className="dash-page w-full min-w-0 pb-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[24px] font-semibold tracking-tight text-white">Settings</h1>
            <p className="mt-1 text-[13px] text-zinc-400">Control how Applivo looks, works and handles your data.</p>
          </div>
          <div className="relative w-full sm:w-[320px]">
            <label className="sr-only" htmlFor="settings-search">Search settings</label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" aria-hidden />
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
              className="h-10 w-full rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset,transparent)] pl-9 pr-9 text-[13px] text-white placeholder:text-zinc-500 focus:border-[var(--app-border-emph,#a1a1aa)] focus:outline-none"
            />
            {query && <button type="button" aria-label="Clear search" onMouseDown={(e) => e.preventDefault()} onClick={() => setQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"><X className="h-3.5 w-3.5" /></button>}
            {open && query.trim() && (
              <ul id="settings-results" role="listbox" className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-menu)] shadow-[var(--shadow-float)]">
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

        {/* Category tabs: one horizontal bar under the heading; scrolls sideways when the window is narrow */}
        <nav aria-label="Settings categories" className="relative mb-6 border-b border-[var(--app-border-strong)]">
          <div role="tablist" aria-orientation="horizontal" className="no-scrollbar -mb-px flex items-center gap-1 overflow-x-auto">
            {CATEGORIES.map((c, i) => {
              const active = c.id === tab;
              return (
                <button
                  key={c.id} ref={(el) => { navRefs.current[c.id] = el; }} role="tab" type="button" id={`settings-tab-${c.id}`} aria-selected={active} aria-controls="settings-panel" tabIndex={active ? 0 : -1}
                  onClick={() => goTo(c.id)} onKeyDown={(e) => onNavKey(e, i)}
                  className={cn(
                    "relative h-10 shrink-0 whitespace-nowrap rounded-t-md px-3 text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]",
                    active ? "font-medium text-white" : "text-zinc-400 hover:text-zinc-100"
                  )}
                >
                  {c.label}
                  <span className={cn("absolute inset-x-2 bottom-0 h-0.5 rounded-full transition-colors", active ? "bg-[var(--app-text)]" : "bg-transparent")} aria-hidden />
                </button>
              );
            })}
          </div>
        </nav>

        <div>
          <main id="settings-panel" role="tabpanel" aria-labelledby={`settings-tab-${tab}`} className="w-full min-w-0">
            <PageHeading title={current.label} description={current.description} right={<SaveStatus />} />
            {tab === "general" && <GeneralSection />}
            {tab === "account" && <AccountSection />}
            {tab === "appearance" && <AppearanceSection />}
            {tab === "notifications" && <NotificationsSection />}
            {tab === "privacy" && <PrivacySecuritySection />}
            {tab === "job-preferences" && <JobPreferencesSection />}
            {tab === "autofill" && <AutofillSection />}
            {tab === "ai" && <AiPreferencesSection goTo={goTo} />}
            {tab === "extension" && <ExtensionPanelBody />}
            {tab === "integrations" && <IntegrationsSection goTo={goTo} />}
            {tab === "billing" && <BillingSection />}
            {tab === "data" && <DataExportSection />}
            {tab === "shortcuts" && <ShortcutsSection />}
            {tab === "help" && <HelpSection />}
          </main>
        </div>
      </div>
    </SettingsProvider>
  );
}

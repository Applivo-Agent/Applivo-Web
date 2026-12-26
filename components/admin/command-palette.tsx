"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  Loader2,
  CornerDownLeft,
  Command,
  Users,
  DollarSign,
  FileText,
  Cpu,
  Repeat,
  Briefcase,
  LayoutDashboard,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { ADMIN_NAV } from "./admin-nav";

interface Hit { id: string; label: string; sub?: string; href: string }
interface Results {
  query: string; users: Hit[]; payments: Hit[]; subscriptions?: Hit[]; applications: Hit[]; jobs?: Hit[]; ai_requests: Hit[];
}
interface Row extends Hit { group: "Pages" | "Users" | "Payments" | "Subscriptions" | "Applications" | "Jobs" | "AI Requests" }

type CategoryTab = "All" | Row["group"];

const TABS: CategoryTab[] = ["All", "Pages", "Users", "Payments", "Subscriptions", "Applications", "Jobs", "AI Requests"];

const GROUP_ICONS: Record<Row["group"], React.ComponentType<{ className?: string }>> = {
  Pages: LayoutDashboard,
  Users: Users,
  Payments: DollarSign,
  Subscriptions: Repeat,
  Applications: FileText,
  Jobs: Briefcase,
  "AI Requests": Cpu,
};

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return <PaletteBody onClose={onClose} />;
}

function PaletteBody({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [debounced, setDebounced] = useState("");
  const [activeTab, setActiveTab] = useState<CategoryTab>("All");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(text.trim()), 200);
    return () => clearTimeout(t);
  }, [text]);

  const search = useQuery({
    queryKey: ["admin-search", debounced],
    queryFn: () => api.get<Results>("/admin/search", { params: { q: debounced } }).then((r) => r.data),
    enabled: debounced.length >= 2,
    staleTime: 15_000,
  });

  const allRows: Row[] = useMemo(() => {
    const q = text.trim().toLowerCase();
    const pages: Row[] = ADMIN_NAV.flatMap((g) =>
      g.items.map((i) => ({
        id: i.href,
        label: i.label,
        sub: g.label,
        href: i.href,
        group: "Pages" as const,
      }))
    ).filter((p) => !q || p.label.toLowerCase().includes(q) || (p.sub ?? "").toLowerCase().includes(q));

    const found: Row[] =
      search.data && search.data.query === debounced
        ? [
            ...search.data.users.map((h) => ({ ...h, group: "Users" as const })),
            ...search.data.payments.map((h) => ({ ...h, group: "Payments" as const })),
            ...(search.data.subscriptions ?? []).map((h) => ({ ...h, group: "Subscriptions" as const })),
            ...search.data.applications.map((h) => ({ ...h, group: "Applications" as const })),
            ...(search.data.jobs ?? []).map((h) => ({ ...h, group: "Jobs" as const })),
            ...search.data.ai_requests.map((h) => ({ ...h, group: "AI Requests" as const })),
          ]
        : [];

    return [...pages, ...found];
  }, [text, debounced, search.data]);

  const filteredRows = useMemo(() => {
    if (activeTab === "All") return allRows;
    return allRows.filter((r) => r.group === activeTab);
  }, [allRows, activeTab]);

  const [prevFilter, setPrevFilter] = useState({ text, activeTab });
  if (prevFilter.text !== text || prevFilter.activeTab !== activeTab) {
    setPrevFilter({ text, activeTab });
    setActiveIndex(0);
  }

  // Arrow keys must not walk the highlight out of sight.
  const results = useRef<HTMLDivElement>(null);
  useEffect(() => {
    results.current?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex]);

  const go = useCallback(
    (row: Row | undefined) => {
      if (!row) return;
      onClose();
      router.push(row.href);
    },
    [onClose, router]
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (filteredRows.length ? Math.min(i + 1, filteredRows.length - 1) : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(filteredRows[activeIndex]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "Tab") {
      e.preventDefault();
      const nextIdx = (TABS.indexOf(activeTab) + (e.shiftKey ? -1 : 1) + TABS.length) % TABS.length;
      setActiveTab(TABS[nextIdx]);
    }
  };

  const isSearching =
    debounced.length >= 2 &&
    (search.isFetching || search.data?.query !== debounced) &&
    !search.isError;

  return (
    <div
      className="fixed inset-0 !m-0 z-[100] flex items-start justify-center bg-black/75 backdrop-blur-sm p-4 sm:pt-[10vh] animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command search"
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-white/10 bg-[var(--sx-bg-141416)] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        {/* Top search input */}
        <div className="flex items-center gap-2.5 px-3 py-2 border-b border-white/[0.08] bg-[var(--sx-bg-111113)]">
          <Search className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search pages, users, emails, payment, invoice, subscription, job or trace IDs..."
            className="flex-1 bg-transparent text-[12px] text-zinc-100 placeholder:text-zinc-500 outline-none"
            role="combobox"
            aria-expanded="true"
            aria-controls="admin-search-results"
          />
          {text && (
            <button
              onClick={() => setText("")}
              className="p-1 rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
              aria-label="Clear query"
            >
              <X className="h-3 w-3" />
            </button>
          )}
          {isSearching && <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-400" />}
          <kbd className="hidden sm:inline-flex items-center text-[11px] tabular-nums text-zinc-500 border border-white/10 bg-white/[0.03] px-1 py-0.2 rounded">
            ESC
          </kbd>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1 px-3 py-1.5 border-b border-white/[0.06] bg-[var(--sx-bg-141416)] overflow-x-auto no-scrollbar">
          {TABS.map((tab) => {
            const count = tab === "All" ? allRows.length : allRows.filter((r) => r.group === tab).length;
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "flex items-center gap-1.5 h-6 px-2 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-white/[0.1] text-white border border-white/10"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03] border border-transparent"
                )}
              >
                <span>{tab}</span>
                <span
                  className={cn(
                    "text-[11px] px-1 py-0.2 rounded",
                    active ? "bg-white/20 text-white" : "bg-white/[0.05] text-zinc-500"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Results List */}
        <div ref={results} id="admin-search-results" role="listbox" className="flex-1 overflow-y-auto p-1.5 space-y-0.5 min-h-[160px]">
          {filteredRows.map((row, idx) => {
            const isSelected = idx === activeIndex;
            const Icon = GROUP_ICONS[row.group] || Command;
            return (
              <div
                key={`${row.group}:${row.id}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => go(row)}
                className={cn(
                  "group flex items-center justify-between gap-2.5 px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors text-[12px]",
                  isSelected
                    ? "bg-white/[0.08] text-white border border-white/10"
                    : "text-zinc-300 hover:bg-white/[0.04] border border-transparent"
                )}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={cn(
                      "p-1 rounded-md border shrink-0",
                      isSelected
                        ? "bg-white/[0.1] border-white/20 text-white"
                        : "bg-white/[0.03] border-white/[0.06] text-zinc-400"
                    )}
                  >
                    <Icon className="h-3 w-3" />
                  </div>
                  <div className="min-w-0 flex flex-col">
                    <span className="font-medium truncate text-zinc-100">{row.label}</span>
                    {row.sub && <span className="text-[11px] text-zinc-500 truncate">{row.sub}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] text-zinc-500 tabular-nums">
                    {row.group}
                  </span>
                  {isSelected && (
                    <CornerDownLeft className="h-3 w-3 text-zinc-400 opacity-70 group-hover:opacity-100" />
                  )}
                </div>
              </div>
            );
          })}

          {filteredRows.length === 0 && !isSearching && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Search className="h-6 w-6 text-zinc-600 mb-1.5" />
              <p className="text-[12px] font-medium text-zinc-300">No matches found</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                {debounced.length < 2
                  ? "Type at least 2 characters to search across databases"
                  : `No results found for "${debounced}" in ${activeTab}`}
              </p>
            </div>
          )}

          {search.isError && (
            <div className="px-2.5 py-1.5 text-[11px] text-rose-400 bg-rose-500/10 rounded-md border border-rose-500/20">
              Live server search encountered an error. Navigation pages are still available.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-3 py-1.5 border-t border-white/[0.08] bg-[var(--sx-bg-111113)] text-[11px] text-zinc-500 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.2 rounded bg-white/[0.05] border border-white/10 text-[11px] text-zinc-400">↑↓</kbd>
              <span>navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.2 rounded bg-white/[0.05] border border-white/10 text-[11px] text-zinc-400">↵</kbd>
              <span>select</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.2 rounded bg-white/[0.05] border border-white/10 text-[11px] text-zinc-400">Tab</kbd>
              <span>switch tab</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.2 rounded bg-white/[0.05] border border-white/10 text-[11px] text-zinc-400">esc</kbd>
              <span>close</span>
            </span>
          </div>
          <span className="text-[11px] text-zinc-600">Applivo Quick Jump</span>
        </div>
      </div>
    </div>
  );
}

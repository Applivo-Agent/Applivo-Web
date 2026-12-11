"use client";
import React from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEFAULT_FILTERS, selectCls, useFilterOptions, type Filters } from "./shared";

const RANGES: { id: Filters["range"]; label: string }[] = [
  { id: "1", label: "24h" }, { id: "7", label: "7d" }, { id: "30", label: "30d" }, { id: "90", label: "90d" }, { id: "custom", label: "Custom" },
];

export function FilterBar({ filters, onChange }: { filters: Filters; onChange: (p: Partial<Filters>) => void }) {
  const { data: opts } = useFilterOptions(filters);
  const dirty = (Object.keys(DEFAULT_FILTERS) as (keyof Filters)[]).some((k) => filters[k] !== DEFAULT_FILTERS[k]);
  const sel = (key: "provider" | "model" | "task", all: string, values?: string[]) => (
    <select aria-label={all} className={selectCls} value={filters[key]} onChange={(e) => onChange({ [key]: e.target.value })}>
      <option value="">{all}</option>
      {filters[key] && !values?.includes(filters[key]) && <option value={filters[key]}>{filters[key]}</option>}
      {values?.map((v) => <option key={v} value={v}>{v}</option>)}
    </select>
  );
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className="inline-flex rounded-md border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] p-0.5 h-8 items-center">
        {RANGES.map((r) => (
          <button key={r.id} onClick={() => onChange({ range: r.id })}
            className={cn("h-7 px-2.5 rounded text-[12px] font-medium transition-colors", filters.range === r.id ? "bg-zinc-800 text-white shadow-xs font-semibold" : "text-zinc-400 hover:text-zinc-200")}>
            {r.label}
          </button>
        ))}
      </div>
      {filters.range === "custom" && (
        <>
          <input type="date" aria-label="From (UTC)" className={selectCls} value={filters.since} max={filters.until || undefined} onChange={(e) => onChange({ since: e.target.value })} />
          <span className="text-zinc-600 text-[12px]">→</span>
          <input type="date" aria-label="To (UTC, inclusive)" className={selectCls} value={filters.until} min={filters.since || undefined} onChange={(e) => onChange({ until: e.target.value })} />
        </>
      )}
      {sel("provider", "All providers", opts?.providers)}
      {sel("model", "All models", opts?.models)}
      {sel("task", "All endpoints", [...new Set([...(opts?.tasks ?? []), ...(opts?.endpoints ?? [])])])}
      <select aria-label="Outcome" className={selectCls} value={filters.outcome} onChange={(e) => onChange({ outcome: e.target.value as Filters["outcome"] })}>
        <option value="all">Any outcome</option><option value="success">Succeeded</option><option value="failed">Failed</option>
      </select>
      <select aria-label="Routing" className={selectCls} value={filters.routing} onChange={(e) => onChange({ routing: e.target.value as Filters["routing"] })}>
        <option value="all">Any routing</option><option value="primary">Primary only</option><option value="fallback">Fallback used</option>
      </select>
      <select aria-label="Traffic" className={selectCls} value={filters.traffic} onChange={(e) => onChange({ traffic: e.target.value as Filters["traffic"] })}>
        <option value="production">Production</option><option value="test">Test</option><option value="all">Prod + test</option>
      </select>
      <button type="button" aria-pressed={filters.compare} onClick={() => onChange({ compare: !filters.compare })}
        title="Overlay the previous period of the same length on supported charts"
        className={cn("h-7 px-2.5 rounded-lg border text-[12px] transition-colors", filters.compare ? "bg-white/[0.08] border-white/25 text-white" : "border-[var(--app-border)] text-zinc-400 hover:text-zinc-200")}>
        Compare previous period
      </button>
      {dirty && (
        <button onClick={() => onChange(DEFAULT_FILTERS)} className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] text-[12px] text-zinc-400 hover:text-white transition-colors">
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      )}
      <span className="ml-auto text-[11.5px] text-zinc-500">Times in UTC</span>
    </div>
  );
}

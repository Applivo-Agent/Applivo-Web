"use client";
import React, { useCallback, useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { ResponsiveContainer, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { CHART_THEME, formatAdaptiveUsd, AdminChartTooltip } from "../ui/chart-theme";

// ── types ──────────────────────────────────────────────────────────────────────────────
export interface Totals {
  attempts: number; requests: number; successful_requests: number; failed_requests: number; failed_attempts: number;
  success_rate: number | null; error_rate: number | null;
  tokens_in: number; tokens_out: number; tokens_cached: number; tokens_reasoning: number; tokens_total: number; cache_hit_rate: number | null;
  spend_usd: number; reported_cost_usd: number; estimated_only_cost_usd: number; unpriced_attempts: number; user_funded_usd: number;
  cost_per_request_usd: number | null; cost_per_1k_requests_usd: number | null;
  latency_avg_ms: number | null; latency_p50_ms: number | null; latency_p95_ms: number | null;
  fallback_requests: number; fallback_rate: number | null; invalid_outputs: number; active_models: number; active_providers: number;
}
export interface Point extends Totals { bucket: string; key?: string; primary_requests: number }
export interface Summary {
  window: Record<string, string | null>; current: Totals; previous: Totals | null;
  deltas_pct: Record<string, number | null>; definitions: Record<string, string>;
}
export interface Series { granularity: "hour" | "day"; split: string; points: Point[]; window?: { since: string; until: string } }

// ── filters (kept in the URL so a view can be shared and drilled into) ──────────────────────
export type Range = "1" | "7" | "30" | "90" | "custom";
export interface Filters {
  range: Range; since: string; until: string;           // since/until: yyyy-mm-dd, used when range=custom
  provider: string; model: string; task: string;
  outcome: "all" | "success" | "failed"; routing: "all" | "primary" | "fallback"; traffic: "production" | "test" | "all";
  compare: boolean;                                       // overlay the previous equal-length period on supported charts
}
export const DEFAULT_FILTERS: Filters = { range: "7", since: "", until: "", provider: "", model: "", task: "", outcome: "all", routing: "all", traffic: "production", compare: false };

function fromUrl(): Filters {
  if (typeof window === "undefined") return DEFAULT_FILTERS;
  const q = new URLSearchParams(window.location.search);
  const pick = <T extends string>(k: string, ok: readonly T[], d: T): T => (ok.includes(q.get(k) as T) ? (q.get(k) as T) : d);
  return {
    range: pick("range", ["1", "7", "30", "90", "custom"] as const, "7"), since: q.get("since") ?? "", until: q.get("until") ?? "",
    provider: q.get("provider") ?? "", model: q.get("model") ?? "", task: q.get("task") ?? "",
    outcome: pick("outcome", ["all", "success", "failed"] as const, "all"), routing: pick("routing", ["all", "primary", "fallback"] as const, "all"),
    traffic: pick("traffic", ["production", "test", "all"] as const, "production"), compare: q.get("compare") === "true",
  };
}

export function useFilters(): [Filters, (patch: Partial<Filters>) => void] {
  const [f, setF] = useState<Filters>(fromUrl);
  const update = useCallback((patch: Partial<Filters>) => {
    setF((cur) => {
      const next = { ...cur, ...patch };
      const q = new URLSearchParams(window.location.search);
      (Object.keys(next) as (keyof Filters)[]).forEach((k) => {
        const v = next[k];
        if (v && v !== DEFAULT_FILTERS[k]) q.set(k, String(v)); else q.delete(k);
      });
      window.history.replaceState(null, "", `${window.location.pathname}${q.toString() ? "?" + q : ""}`);
      return next;
    });
  }, []);
  return [f, update];
}

/** Query params for the analytics API. Custom ranges are whole UTC days, `until` exclusive. */
export function apiParams(f: Filters, extra: Record<string, string | number | undefined> = {}) {
  const p: Record<string, string | number | undefined> = {
    provider: f.provider || undefined, model: f.model || undefined, task: f.task || undefined,
    outcome: f.outcome, routing: f.routing, traffic: f.traffic, ...extra,
  };
  if (f.range === "custom" && f.since) {
    p.since = `${f.since}T00:00:00Z`;
    p.until = f.until ? new Date(new Date(`${f.until}T00:00:00Z`).getTime() + 86_400_000).toISOString() : undefined;
  } else {
    p.days = f.range === "custom" ? 7 : Number(f.range);
  }
  return p;
}

/** Link to the request log filtered like the current view (drill-down). */
export function logsHref(f: Filters, extra: Record<string, string | undefined> = {}) {
  const q = new URLSearchParams();
  const ap = apiParams(f, extra);
  const map: Record<string, string | number | undefined> = {
    provider: ap.provider, model: ap.model, task: ap.task, outcome: ap.outcome === "all" ? undefined : ap.outcome,
    routing: ap.routing === "all" ? undefined : ap.routing, traffic: ap.traffic === "production" ? undefined : ap.traffic,
    since: ap.since, until: ap.until, days: ap.since ? undefined : ap.days, ...extra,
  };
  Object.entries(map).forEach(([k, v]) => v !== undefined && v !== "" && q.set(k, String(v)));
  return `/admin/ai/logs${q.toString() ? "?" + q : ""}`;
}

// ── data hooks ─────────────────────────────────────────────────────────────────────────
const Q = { staleTime: 30_000, placeholderData: keepPreviousData } as const;
const core = (f: Filters): Filters => ({ ...f, compare: false });     // the compare toggle must not refetch the current period
export const useSummary = (f: Filters) => useQuery({ queryKey: ["ai-summary", core(f)], queryFn: () => api.get<Summary>("/admin/ai/analytics/summary", { params: apiParams(f) }).then((r) => r.data), ...Q });
export const useSeries = (f: Filters, split: "none" | "provider" | "model" | "task" = "none", enabled = true) =>
  useQuery({ queryKey: ["ai-series", core(f), split], queryFn: () => api.get<Series>("/admin/ai/analytics/timeseries", { params: apiParams(f, { split }) }).then((r) => r.data), enabled, ...Q });
export const useFilterOptions = (f: Filters) =>
  useQuery({ queryKey: ["ai-filter-options", f.range, f.since, f.until, f.traffic], queryFn: () => api.get<{ providers: string[]; models: string[]; tasks: string[]; endpoints: string[] }>("/admin/ai/analytics/filters", { params: apiParams({ ...f, provider: "", model: "", task: "" }) }).then((r) => r.data), staleTime: 60_000 });

// ── formatting ─────────────────────────────────────────────────────────────────────────
export const fmtUsd = formatAdaptiveUsd;
export const fmtInt = (n: number | null | undefined) => (n == null ? "—" : n.toLocaleString());
export const fmtCompact = (n: number | null | undefined) => (n == null ? "—" : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(Math.round(n)));
export const fmtPct = (n: number | null | undefined, d = 1) => (n == null ? "—" : `${n.toFixed(d)}%`);
export const fmtMs = (n: number | null | undefined) => (n == null ? "—" : n >= 1000 ? `${(n / 1000).toFixed(1)}s` : `${Math.round(n)}ms`);
/** Axis tick label. Hourly ticks over more than one day also carry the date, otherwise "12:00" repeats and is ambiguous. */
export const tickFor = (g: "hour" | "day", multiDay = false) => (iso: string) => {
  const d = new Date(iso);
  if (g === "hour") {
    return multiDay
      ? d.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" })
      : d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  }
  return d.toLocaleDateString([], { month: "short", day: "numeric", timeZone: "UTC" });
};
export const isMultiDay = (win?: { since?: string | null; until?: string | null }) =>
  !!win?.since && !!win?.until && Date.parse(win.until) - Date.parse(win.since) > 86_400_000 * 1.01;
export const labelFor = (g: "hour" | "day") => (iso: string) =>
  g === "hour" ? `${new Date(iso).toLocaleString([], { timeZone: "UTC", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })} UTC` : `${new Date(iso).toLocaleDateString([], { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" })} (UTC)`;

/** Wide points (one per bucket×key) → one row per bucket with a column per key, for stacked charts. */
export function pivot(points: Point[], value: (p: Point) => number, topN = 6) {
  const totals = new Map<string, number>();
  points.forEach((p) => p.key && totals.set(p.key, (totals.get(p.key) ?? 0) + value(p)));
  const keys = [...totals.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const shown = keys.slice(0, topN), hasOther = keys.length > topN;
  const rows = new Map<string, Record<string, number | string>>();
  points.forEach((p) => {
    const row = rows.get(p.bucket) ?? { bucket: p.bucket };
    const k = p.key && shown.includes(p.key) ? p.key : "Other";
    row[k] = ((row[k] as number) ?? 0) + value(p);
    rows.set(p.bucket, row);
  });
  return { rows: [...rows.values()].sort((a, b) => String(a.bucket).localeCompare(String(b.bucket))), keys: hasOther ? [...shown, "Other"] : shown };
}
export const colorFor = (i: number) => CHART_THEME.palette[i % CHART_THEME.palette.length];
export const COLORS = { spend: "var(--cc-a855f7)", reported: "var(--cc-a855f7)", estimated: "var(--cc-c084fc)", ok: "var(--cc-10b981)", fail: "var(--cc-ef4444)", tin: "var(--cc-3b82f6)", tout: "var(--cc-10b981)", cached: "var(--cc-06b6d4)", uncached: "var(--cc-52525b)", p50: "var(--cc-3b82f6)", p95: "var(--cc-f59e0b)", primary: "var(--cc-3b82f6)", fallback: "var(--cc-f59e0b)", prev: "var(--chart-axis)" };

// ── chart scaffolding ──────────────────────────────────────────────────────────────────
export function ChartCard({ title, hint, loading, empty, children, right, height = 170 }: {
  title: string; hint?: string; loading?: boolean; empty?: boolean; children: React.ReactNode; right?: React.ReactNode; height?: number;
}) {
  return (
    <div className="rounded-lg border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] p-3.5">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <h3 className="text-[13.5px] font-semibold text-white truncate">{title}</h3>
          {hint && <p className="text-[12px] text-zinc-400 truncate">{hint}</p>}
        </div>
        {right}
      </div>
      <div style={{ height }} className="w-full">
        {loading ? <div className="h-full flex items-center justify-center"><Loader2 className="h-4 w-4 animate-spin text-zinc-500" /></div>
          : empty ? <div className="h-full flex items-center justify-center text-[12px] text-zinc-500 text-center px-6">No data for this selection</div>
          : <ResponsiveContainer width="100%" height="100%">{children as React.ReactElement}</ResponsiveContainer>}
      </div>
    </div>
  );
}

export function axes(g: "hour" | "day", yFmt: (n: number) => string, extra?: { width?: number }) {
  return [
    <CartesianGrid key="g" stroke={CHART_THEME.colors.grid} strokeDasharray="2 4" vertical={false} />,
    <XAxis key="x" dataKey="bucket" tickFormatter={tickFor(g)} stroke={CHART_THEME.colors.axisText} fontSize={10.5} tickLine={false} axisLine={false} minTickGap={24} />,
    <YAxis key="y" tickFormatter={yFmt} stroke={CHART_THEME.colors.axisText} fontSize={10.5} tickLine={false} axisLine={false} width={extra?.width ?? 44} />,
  ];
}
export const tooltip = (g: "hour" | "day", fmt: (v: unknown, name?: string) => string) => (
  <Tooltip key="t" cursor={{ stroke: "var(--chart-cursor)" }} content={<AdminChartTooltip valueFormatter={(v) => fmt(v)} formatter={(v, n) => [fmt(v, n), n]} />} labelFormatter={(l) => labelFor(g)(String(l))} />
);
export const legend = <Legend key="l" iconType="circle" iconSize={6} wrapperStyle={{ fontSize: 11, color: "rgb(var(--tw-zinc-400))", paddingTop: 2 }} />;

// ── small shared controls ──────────────────────────────────────────────────────────────
export const selectCls = "h-8 rounded-md bg-[var(--app-nested,#18181b)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] px-2.5 text-[12px] text-zinc-200 outline-none focus:border-zinc-500 max-w-[170px]";
export function Delta({ pct, invert }: { pct: number | null | undefined; invert?: boolean }) {
  if (pct == null) return <span className="text-[10.5px] text-zinc-600">no prior data</span>;
  const good = invert ? pct <= 0 : pct >= 0;
  return <span className={cn("text-[10.5px] tabular-nums font-medium", Math.abs(pct) < 0.05 ? "text-zinc-500" : good ? "text-emerald-400" : "text-rose-400")}>{pct > 0 ? "▲" : pct < 0 ? "▼" : "•"} {Math.abs(pct).toFixed(1)}%</span>;
}


// ── previous-period comparison ─────────────────────────────────────────────────────────────
const DAY_MS = 86_400_000;
/** The equal-length window immediately before the current one (custom ranges are whole UTC days). */
export function previousWindow(f: Filters, nowMs: number) {
  let end = nowMs, start: number;
  if (f.range === "custom" && f.since) {
    start = Date.parse(`${f.since}T00:00:00Z`);
    end = f.until ? Date.parse(`${f.until}T00:00:00Z`) + DAY_MS : nowMs;
  } else {
    start = nowMs - (f.range === "custom" ? 7 : Number(f.range)) * DAY_MS;
  }
  const span = end - start;
  return { since: new Date(start - span).toISOString(), until: new Date(start).toISOString(), spanMs: span };
}

export function usePrevSeries(f: Filters, enabled: boolean) {
  return useQuery({
    queryKey: ["ai-series-prev", core(f)],
    queryFn: () => {
      const win = previousWindow(f, Math.floor(Date.now() / 60_000) * 60_000);        // computed at fetch time, not during render
      return api.get<Series>("/admin/ai/analytics/timeseries", { params: { ...apiParams(f, { split: "none" }), days: undefined, since: win.since, until: win.until } })
        .then((r) => ({ ...r.data, spanMs: win.spanMs }));
    },
    enabled, ...Q,
  });
}

/** Current points plus `prev_<field>` taken from the previous window shifted forward by its length. Real buckets only:
 * nothing is interpolated, and a bucket missing in one period stays missing there. */
export function mergePrevious(current: Point[], prev: Point[] | undefined, spanMs: number | undefined, fields: (keyof Point)[]) {
  if (!prev || !spanMs) return { rows: current as (Point & Record<string, unknown>)[], hasPrev: false };
  const rows = new Map<number, Record<string, unknown>>();
  current.forEach((p) => rows.set(Date.parse(p.bucket), { ...p }));
  prev.forEach((p) => {
    const t = Date.parse(p.bucket) + spanMs;
    const row = rows.get(t) ?? { bucket: new Date(t).toISOString() };
    fields.forEach((k) => { row[`prev_${String(k)}`] = p[k]; });
    rows.set(t, row);
  });
  return { rows: [...rows.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]) as (Point & Record<string, unknown>)[], hasPrev: prev.length > 0 };
}


// ── dense time axis ────────────────────────────────────────────────────────────────────────
/** Counts, tokens and spend: a bucket with no ledger rows genuinely had none, so it is 0. Rates and latencies stay empty. */
export const ADDITIVE_FIELDS = ["attempts", "requests", "successful_requests", "failed_requests", "primary_requests", "fallback_requests", "failed_attempts",
  "tokens_in", "tokens_out", "tokens_cached", "tokens_reasoning", "tokens_total", "spend_usd", "reported_cost_usd", "estimated_only_cost_usd", "unpriced_attempts"];

/** Every bucket of the window, so the time axis is evenly spaced and quiet periods are visible instead of squeezed out. */
export function densify<T extends { bucket: string }>(rows: T[], win: { since: string; until: string } | undefined, gran: "hour" | "day", zero: string[] = ADDITIVE_FIELDS): T[] {
  if (!win) return rows;
  const step = gran === "hour" ? 3_600_000 : 86_400_000;
  const start = Math.floor(Date.parse(win.since) / step) * step, end = Date.parse(win.until);
  if (!Number.isFinite(start) || !Number.isFinite(end) || (end - start) / step > 800) return rows;     // never explode the chart
  const have = new Map(rows.map((r) => [Date.parse(r.bucket), r]));
  const out: T[] = [];
  for (let t = start; t < end; t += step) {
    out.push(have.get(t) ?? ({ bucket: new Date(t).toISOString(), ...Object.fromEntries(zero.map((k) => [k, 0])) } as unknown as T));
  }
  return out;
}

/** Same for pivoted rows (one column per series key): missing buckets are 0 for every key. */
export function densifyRows(rows: Record<string, number | string>[], keys: string[], win: { since: string; until: string } | undefined, gran: "hour" | "day") {
  return densify(rows as { bucket: string }[], win, gran, keys) as Record<string, number | string>[];
}

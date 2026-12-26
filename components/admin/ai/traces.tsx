"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Copy } from "lucide-react";
import { LangfuseLogo } from "@/components/admin/ui/langfuse-logo";
import { toast } from "sonner";
import { ChartPanel, TimeBars, TimeLines, BarList, KIT } from "../ui/chart-kit";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { PageHeader } from "../ui/page-header";
import { Drawer } from "../ui/drawer";
import { CopyId } from "../ui/copy-id";
import { FilterBar } from "./filters";
import {
  apiParams, useFilters, fmtUsd, fmtInt, fmtMs, selectCls, logsHref, tickFor, labelFor, densify, isMultiDay, type Filters,
} from "./shared";
import { SearchInput } from "../ui/search-input";

type Outcome = "clean" | "retried" | "fallback" | "failed";
interface TraceRow {
  trace_id: string; started_at: string; spans: number; duration_ms: number; tokens_in: number; tokens_out: number;
  cost_usd: number; unpriced_spans: number; succeeded: boolean; failed_spans: number; fallback_served: boolean; outcome: Outcome;
  user_id: string | null; user_email: string | null; endpoint: string | null; task_type: string | null; model: string | null; provider: string | null; is_test: boolean;
  langfuse_url?: string | null;
}
interface Span {
  index: number; id: string; attempt: number | null; provider: string; upstream_provider: string | null; model: string; requested_model: string | null;
  success: boolean; status_code: number; error_class: string | null; latency_ms: number; start_offset_ms: number; end_offset_ms: number;
  input_tokens: number; output_tokens: number; cached_tokens: number; reasoning_tokens: number; provider_cost_usd: number | null;
  estimated_cost_usd: number | null; cost_source: "provider" | "estimate" | "unpriced"; funded_by: "applivo" | "user"; fallback_used: boolean;
  upstream_request_id: string | null; created_at: string;
}
interface TraceDetail {
  trace_id: string; started_at: string; wall_ms: number; duration_ms: number; spans: Span[]; succeeded: boolean; failed_spans: number;
  fallback_served: boolean; outcome: Outcome; user_id: string | null; user_email: string | null; endpoint: string | null; task_type: string | null;
  is_test: boolean; tokens_in: number; tokens_out: number; cost_usd: number; wasted_cost_usd: number; unpriced_spans: number;
  langfuse_url?: string | null;
}
interface SeriesRes {
  granularity: "hour" | "day"; truncated: boolean; window?: { since: string; until: string }; spans_distribution: Record<string, number>;
  points: { bucket: string; traces: number; clean: number; retried: number; fallback: number; failed: number; duration_p50_ms: number | null; duration_p95_ms: number | null }[];
}
interface InsightsRes {
  min_traces: number; traces_considered: number;
  slowest_endpoints: { endpoint: string; traces: number; duration_p95_ms: number }[];
  highest_retry_endpoints: { endpoint: string; traces: number; retry_rate: number }[];
  highest_fallback_models: { model: string; traces: number; fallback_rate: number }[];
  costliest_traces: { trace_id: string; cost_usd: number; endpoint: string | null; model: string | null; duration_ms: number }[];
}

const OUTCOME: Record<Outcome, { label: string; cls: string; bar: string }> = {
  clean: { label: "Succeeded", cls: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20", bar: "var(--cc-10b981)" },
  retried: { label: "Retried", cls: "text-amber-300 bg-amber-500/10 border-amber-500/20", bar: "var(--cc-f59e0b)" },
  fallback: { label: "Via fallback", cls: "text-amber-300 bg-amber-500/10 border-amber-500/20", bar: "var(--cc-f59e0b)" },
  failed: { label: "Failed", cls: "text-rose-300 bg-rose-500/10 border-rose-500/20", bar: "var(--cc-ef4444)" },
};
export function OutcomeBadge({ outcome }: { outcome: Outcome }) {
  const o = OUTCOME[outcome];
  return <span className={cn("inline-flex items-center h-5 px-2 rounded-md border text-[11px] font-medium whitespace-nowrap", o.cls)}>{o.label}</span>;
}

const QUICK = [
  { id: "all", label: "All" }, { id: "failed", label: "Failed" }, { id: "recovered", label: "Recovered" },
  { id: "retried", label: "Retried" }, { id: "fallback", label: "Used fallback" },
  { id: "slowest", label: "Slowest 5%" }, { id: "unpriced", label: "Unpriced" },
] as const;
const when = (iso: string) => new Date(iso).toLocaleString([], { timeZone: "UTC", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

// ── detail ─────────────────────────────────────────────────────────────────────────────
export function TraceDetailView({ traceId, filters }: { traceId: string; filters?: Filters }) {
  const q = useQuery({ queryKey: ["ai-trace", traceId], queryFn: () => api.get<TraceDetail>(`/admin/ai/traces/${encodeURIComponent(traceId)}`).then((r) => r.data), staleTime: 15_000, retry: false });
  const [open, setOpen] = useState<number | null>(null);
  if (q.isLoading) return <p className="p-4 text-[12px] text-zinc-500">Loading trace…</p>;
  if (q.isError || !q.data) return <p className="p-4 text-[12px] text-rose-400">Trace not found. It may be outside retention or belong to a different environment.</p>;
  const t = q.data;
  const total = Math.max(t.wall_ms, 1);
  const retries = t.spans.filter((s) => !s.success).length;
  const summary = `${t.spans.length} attempt${t.spans.length === 1 ? "" : "s"}` + (retries ? `: ${retries} failed` : "") + (t.fallback_served ? ", served via fallback" : "");
  const stat = (label: string, value: React.ReactNode) => (
    <div className="min-w-0"><div className="text-[11px] text-zinc-500">{label}</div><div className="text-[12px] text-zinc-100 tabular-nums truncate">{value}</div></div>
  );
  return (
    <div className="p-4 space-y-4 text-[12px]">
      <div className="flex flex-wrap items-center gap-2">
        <OutcomeBadge outcome={t.outcome} />
        <span className="text-zinc-400">{summary}</span>
        {t.is_test && <span className="h-5 px-2 rounded-md border border-zinc-700 text-[11px] text-zinc-400 inline-flex items-center">test</span>}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {stat("Started (UTC)", when(t.started_at))}
        {stat("Total duration", fmtMs(t.duration_ms))}
        {stat("Cost", t.unpriced_spans ? `${fmtUsd(t.cost_usd)} + ${t.unpriced_spans} unpriced` : fmtUsd(t.cost_usd))}
        {stat("User", t.user_id ? <Link className="hover:text-white underline-offset-2 hover:underline" href={`/admin/users/detail/?id=${t.user_id}`}>{t.user_email ?? t.user_id}</Link> : "system")}
        {stat("Endpoint", t.endpoint ?? t.task_type ?? "—")}
        {stat("Tokens in / out", `${fmtInt(t.tokens_in)} / ${fmtInt(t.tokens_out)}`)}
      </div>
      <p className="text-[11px] text-zinc-400">Cost split: <span className="text-emerald-300">{fmtUsd(Math.max(t.cost_usd - t.wasted_cost_usd, 0))}</span> on successful attempts, <span className={t.wasted_cost_usd > 0 ? "text-amber-300" : "text-zinc-300"}>{fmtUsd(t.wasted_cost_usd)}</span> on failed attempts.</p>

      <section>
        <h3 className="text-[13px] font-semibold text-white mb-2">Waterfall</h3>
        <div className="space-y-1.5">
          {t.spans.map((s, i) => {
            const prev = t.spans[i - 1];
            const wait = prev ? s.start_offset_ms - prev.end_offset_ms : 0;
            const left = (s.start_offset_ms / total) * 100;
            const width = Math.max(((s.end_offset_ms - s.start_offset_ms) / total) * 100, 1.2);
            const color = !s.success ? "#ef4444" : s.fallback_used || s.index > 1 ? "#f59e0b" : "#10b981";
            return (
              <React.Fragment key={s.id}>
              {wait > 50 && <div className="flex items-center gap-2 text-[11px] text-zinc-600 pl-2"><span className="border-l border-dotted border-zinc-600 h-3" />wait {fmtMs(wait)}</div>}
              <button onClick={() => setOpen(open === s.index ? null : s.index)} className="w-full text-left group">
                <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-0.5">
                  <span className="truncate">#{s.index} {s.provider} / {s.model}</span>
                  <span className="tabular-nums shrink-0 ml-2">{s.status_code} · {fmtMs(s.latency_ms)} · {s.cost_source === "unpriced" ? "unpriced" : fmtUsd(s.provider_cost_usd ?? s.estimated_cost_usd)}</span>
                </div>
                <div className="relative h-4 rounded bg-zinc-900 border border-[var(--app-border)] overflow-hidden">
                  <div className="absolute top-0 bottom-0 rounded-sm group-hover:brightness-125" style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%`, background: color }} />
                </div>
              </button>
              </React.Fragment>
            );
          })}
          <div className="flex justify-between text-[11px] text-zinc-600 tabular-nums"><span>0</span><span>{fmtMs(t.wall_ms / 2)}</span><span>{fmtMs(t.wall_ms)}</span></div>
        </div>
        <p className="text-[11px] text-zinc-600 mt-1">Span start is derived from completion time minus latency; gaps are queue or retry wait.</p>
      </section>

      <section>
        <h3 className="text-[13px] font-semibold text-white mb-2">Spans</h3>
        <div className="rounded-lg border border-[var(--app-border)] divide-y divide-[var(--app-border)]">
          {t.spans.map((s) => (
            <div key={s.id}>
              <button onClick={() => setOpen(open === s.index ? null : s.index)} className="w-full grid grid-cols-[28px_1fr_auto_auto] items-center gap-2 px-3 py-2 text-left hover:bg-white/[0.02]">
                <span className="text-zinc-500 tabular-nums">#{s.index}</span>
                <span className="truncate text-zinc-200">{s.provider} / {s.model}{s.upstream_provider ? <span className="text-zinc-500"> via {s.upstream_provider}</span> : null}</span>
                <span className={cn("text-[11px] font-medium", s.success ? "text-emerald-400" : "text-rose-400")}>{s.success ? "OK" : s.error_class ?? "error"} {s.status_code}</span>
                <span className="tabular-nums text-zinc-400 w-16 text-right">{fmtMs(s.latency_ms)}</span>
              </button>
              {open === s.index && (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 px-3 pb-3 text-[11px]">
                  {([
                    ["Requested model", s.requested_model ?? s.model], ["Served model", s.model],
                    ["Tokens in / out", `${fmtInt(s.input_tokens)} / ${fmtInt(s.output_tokens)}`], ["Cached / reasoning", `${fmtInt(s.cached_tokens)} / ${fmtInt(s.reasoning_tokens)}`],
                    ["Cost", s.cost_source === "unpriced" ? "unpriced" : `${fmtUsd(s.provider_cost_usd ?? s.estimated_cost_usd)} (${s.cost_source === "provider" ? "provider-reported" : "estimated"})`],
                    ["Funded by", s.funded_by], ["Route", s.fallback_used ? "fallback" : "primary"], ["Attempt", s.attempt ?? "—"],
                    ["Upstream request ID", s.upstream_request_id ?? "—"], ["Span ID", s.id],
                  ] as [string, React.ReactNode][]).map(([k, v]) => (
                    <div key={k} className="min-w-0"><dt className="text-zinc-500">{k}</dt><dd className="text-zinc-200 truncate" title={String(v)}>{v}</dd></div>
                  ))}
                </dl>
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-2 pt-1">
        <button className={cn(selectCls, "inline-flex items-center gap-1")} onClick={() => { navigator.clipboard?.writeText(JSON.stringify(t, null, 2)); toast.success("Trace JSON copied"); }}><Copy className="h-3 w-3" /> Copy JSON</button>
        <Link className={cn(selectCls, "inline-flex items-center")} href={`/admin/ai/logs?search=${encodeURIComponent(t.trace_id)}&days=${filters?.range === "custom" ? 90 : filters?.range ?? 90}`}>Open in request logs</Link>
        {t.langfuse_url && <a href={t.langfuse_url} target="_blank" rel="noopener noreferrer" className={cn(selectCls, "inline-flex items-center gap-1.5")}><LangfuseLogo className="h-4 w-4" />Open in Langfuse</a>}
        <CopyId id={t.trace_id} truncate={false} label="Trace ID" />
      </div>
      <p className="text-[11px] text-zinc-600">Prompts and completions are not stored, so they cannot be shown here.</p>
    </div>
  );
}

// ── list page ──────────────────────────────────────────────────────────────────────────
export function Traces({ initialTraceId }: { initialTraceId?: string }) {
  const [filters, setFilters] = useFilters();
  const [quick, setQuick] = useState<(typeof QUICK)[number]["id"]>("all");
  const [sort, setSort] = useState<"time" | "duration" | "cost" | "spans">("time");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  // Seeded from ?search= so links from user pages and global search open a filtered list.
  const [applied, setApplied] = useState(() =>
    typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("search") ?? "",
  );
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string | null>(initialTraceId ?? null);

  const base = apiParams(filters);
  const list = useQuery({
    queryKey: ["ai-traces", filters, quick, sort, order, applied, page],
    queryFn: () => api.get<{ total: number; page_size: number; langfuse_project_url?: string | null; items: TraceRow[] }>("/admin/ai/traces", {
      params: { ...base, trace_outcome: ["all", "slowest", "unpriced"].includes(quick) ? undefined : quick, slowest: quick === "slowest" || undefined, unpriced: quick === "unpriced" || undefined, sort, order, search: applied || undefined, page, page_size: 50 },
    }).then((r) => r.data),
    staleTime: 20_000, placeholderData: keepPreviousData,
  });
  const series = useQuery({ queryKey: ["ai-traces-series", filters], queryFn: () => api.get<SeriesRes>("/admin/ai/traces/series", { params: base }).then((r) => r.data), staleTime: 30_000, placeholderData: keepPreviousData });
  const insights = useQuery({ queryKey: ["ai-traces-insights", filters], queryFn: () => api.get<InsightsRes>("/admin/ai/traces/insights", { params: base }).then((r) => r.data), staleTime: 60_000, placeholderData: keepPreviousData });

  useEffect(() => { setPage(1); }, [filters, quick, sort, order, applied]);
  const open = (id: string | null) => {
    setSelected(id);
    window.history.replaceState(null, "", id ? `/admin/ai/traces/detail/?traceId=${encodeURIComponent(id)}` : `/admin/ai/traces${window.location.search}`);
  };

  const g = series.data?.granularity ?? "day";
  const rawPts = series.data?.points ?? [];
  const pts = densify(rawPts, series.data?.window, g, ["traces", "clean", "retried", "fallback", "failed"]);
  const empty = !series.isLoading && rawPts.length === 0;
  const xFmt = tickFor(g, isMultiDay(series.data?.window));
  const sumOf = (k: "clean" | "retried" | "fallback" | "failed" | "traces") => pts.reduce((a, p) => a + p[k], 0);
  const totalTraces = sumOf("traces");
  const dist = series.data?.spans_distribution ?? {};
  const spanShare = totalTraces ? Math.round((100 * (dist["1"] ?? 0)) / totalTraces) : 0;
  const last = [...pts].reverse().find((p) => p.duration_p50_ms != null);
  const lastP50 = last?.duration_p50_ms ?? null, lastP95 = last?.duration_p95_ms ?? null;
  const items = list.data?.items ?? [];
  const pages = Math.max(1, Math.ceil((list.data?.total ?? 0) / 50));
  const th = (label: string, key?: typeof sort, right = false) => (
    <th className={cn("px-2.5 py-1.5 text-[11px] font-medium text-zinc-500 whitespace-nowrap", right ? "text-right" : "text-left")}>
      {key ? <button className="hover:text-zinc-200" onClick={() => { if (sort === key) setOrder(order === "desc" ? "asc" : "desc"); else { setSort(key); setOrder("desc"); } }}>{label}{sort === key ? (order === "desc" ? " ↓" : " ↑") : ""}</button> : label}
    </th>
  );
  const ins = insights.data;
  const hasInsights = !!ins && (ins.slowest_endpoints.length || ins.highest_retry_endpoints.length || ins.highest_fallback_models.length || ins.costliest_traces.length);

  return (
    <div className="space-y-3">
      <PageHeader title="Traces" description="One row per logical request. Each retry or fallback is a span." toolbar={list.data?.langfuse_project_url ? <a href={`${list.data.langfuse_project_url}/traces`} target="_blank" rel="noopener noreferrer" className="app-btn inline-flex items-center gap-1.5"><LangfuseLogo className="h-4 w-4" />Open Langfuse</a> : undefined} />
      <FilterBar filters={filters} onChange={setFilters} />
      <div className="grid gap-3 lg:grid-cols-3">
        <ChartPanel title="Traces by outcome" subtitle="Bucketed by first attempt"
          value={fmtInt(totalTraces)} valueLabel="Total traces"
          stats={[{ label: "Failed", value: fmtInt(sumOf("failed")) }]}
          series={[{ key: "clean", name: "Succeeded", color: KIT.good, total: fmtInt(sumOf("clean")) }, { key: "retried", name: "Retried", color: KIT.warn, total: fmtInt(sumOf("retried")) },
            { key: "fallback", name: "Via fallback", color: "var(--cc-fb923c)", total: fmtInt(sumOf("fallback")) }, { key: "failed", name: "Failed", color: KIT.bad, total: fmtInt(sumOf("failed")) }]}
          loading={series.isLoading} empty={empty} height={150}>
          {(h) => <TimeBars data={pts as never} stacked hidden={h} xFmt={xFmt} labelFmt={labelFor(g)} yFmt={fmtInt} valueFmt={(v) => fmtInt(v)}
            series={[{ key: "clean", name: "Succeeded", color: KIT.good }, { key: "retried", name: "Retried", color: KIT.warn }, { key: "fallback", name: "Via fallback", color: "var(--cc-fb923c)" }, { key: "failed", name: "Failed", color: KIT.bad }]} />}
        </ChartPanel>
        <ChartPanel title="Trace duration" subtitle="Sum of attempt latencies"
          value={fmtMs(lastP50)} valueLabel="Median duration"
          stats={[{ label: "p95", value: fmtMs(lastP95) }]}
          series={[{ key: "duration_p50_ms", name: "p50", color: KIT.info }, { key: "duration_p95_ms", name: "p95", color: KIT.warn }]} loading={series.isLoading} empty={empty} height={150}>
          {(h) => <TimeLines data={pts as never} hidden={h} xFmt={xFmt} labelFmt={labelFor(g)} yFmt={fmtMs} yWidth={48} valueFmt={(v) => fmtMs(v)}
            series={[{ key: "duration_p50_ms", name: "p50", color: KIT.info }, { key: "duration_p95_ms", name: "p95", color: KIT.warn }]} />}
        </ChartPanel>
        <ChartPanel plain title="Spans per trace" subtitle="2+ means a retry or fallback happened"
          value={`${spanShare}%`} valueLabel="Single span"
          stats={[{ label: "with retries", value: fmtInt((dist["2"] ?? 0) + (dist["3+"] ?? 0)) }]}
          loading={series.isLoading} empty={empty || totalTraces === 0}>
          <div className="pt-1">
            <BarList
              fmt={fmtInt}
              rows={Object.entries(dist).map(([k, n]) => ({
                label: `${k} span${k === "1" ? "" : "s"}`,
                value: n,
                sub: totalTraces ? `${Math.round((100 * n) / totalTraces)}%` : undefined,
                color: k === "1" ? KIT.info : k === "2" ? KIT.warn : KIT.bad,
              }))}
            />
          </div>
        </ChartPanel>
      </div>
      {series.data?.truncated && <p className="text-[11px] text-amber-300">Charts use the most recent 20,000 traces in this window.</p>}

      {hasInsights && ins && (
        <div className="rounded-[14px] border border-[var(--app-border)] bg-[var(--app-card)] p-3 grid gap-3 md:grid-cols-2 lg:grid-cols-4 text-[11px]">
          {([
            ["Slowest endpoints (p95)", ins.slowest_endpoints.map((x) => [x.endpoint, fmtMs(x.duration_p95_ms)])],
            ["Highest retry rate", ins.highest_retry_endpoints.map((x) => [x.endpoint, `${x.retry_rate}%`])],
            ["Highest fallback rate", ins.highest_fallback_models.map((x) => [x.model, `${x.fallback_rate}%`])],
          ] as [string, string[][]][]).map(([title, rows]) => rows.length > 0 && (
            <div key={title} className="min-w-0"><div className="text-[11px] text-zinc-500 mb-1">{title}</div>
              {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-2"><span className="truncate text-zinc-300">{k}</span><span className="tabular-nums text-zinc-100">{v}</span></div>)}</div>
          ))}
          {ins.costliest_traces.length > 0 && <div className="min-w-0"><div className="text-[11px] text-zinc-500 mb-1">Costliest traces</div>
            {ins.costliest_traces.map((x) => <button key={x.trace_id} onClick={() => open(x.trace_id)} className="w-full flex justify-between gap-2 hover:text-white text-left"><span className="truncate text-zinc-300">{x.endpoint ?? x.model ?? x.trace_id.slice(0, 8)}</span><span className="tabular-nums text-zinc-100">{fmtUsd(x.cost_usd)}</span></button>)}</div>}
        </div>
      )}

      <div className="rounded-[14px] border border-[var(--app-border)] bg-[var(--app-card)] overflow-hidden">
        <div className="p-3 flex flex-wrap items-center gap-1.5">
          {QUICK.map((c) => (
            <button key={c.id} onClick={() => setQuick(c.id)} className={cn("h-7 px-2.5 rounded-lg text-[11px] border", quick === c.id ? "bg-zinc-700 border-zinc-600 text-white" : "border-[var(--app-border)] text-zinc-400 hover:text-zinc-200")}>{c.label}</button>
          ))}
          <SearchInput value={applied} onSearch={setApplied} placeholder="Trace ID, Langfuse trace ID, user ID or email" className="ml-auto w-[240px]" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead className="border-y border-[var(--app-border)]"><tr>
              {th("Time (UTC)", "time")}{th("Trace")}{th("User")}{th("Endpoint")}{th("Model")}{th("Spans", "spans", true)}{th("Duration", "duration", true)}{th("Tokens in/out", undefined, true)}{th("Cost", "cost", true)}{th("Outcome")}{th("Route")}{th("")}
            </tr></thead>
            <tbody className="divide-y divide-[var(--app-border)]">
              {list.isLoading && <tr><td colSpan={12} className="px-3 py-6 text-center text-zinc-500">Loading…</td></tr>}
              {list.isError && <tr><td colSpan={12} className="px-3 py-6 text-center text-rose-400">Could not load traces</td></tr>}
              {!list.isLoading && !list.isError && items.length === 0 && <tr><td colSpan={12} className="px-3 py-8 text-center text-zinc-500">No traces match these filters</td></tr>}
              {items.map((r) => (
                <tr key={r.trace_id} onClick={() => open(r.trace_id)} className="hover:bg-white/[0.02] cursor-pointer">
                  <td className="px-2.5 py-1.5 text-zinc-300 whitespace-nowrap tabular-nums">{when(r.started_at)}</td>
                  <td className="px-2.5 py-1.5 tabular-nums text-[11px] text-zinc-400 whitespace-nowrap" title={r.trace_id}>{r.trace_id.slice(0, 8)}… <button aria-label="Copy trace ID" className="align-middle text-zinc-600 hover:text-zinc-200" onClick={(e) => { e.stopPropagation(); navigator.clipboard?.writeText(r.trace_id); toast.success("Trace ID copied"); }}><Copy className="inline h-3 w-3" /></button></td>
                  <td className="px-2.5 py-1.5 text-zinc-300 max-w-[160px] truncate" title={r.user_email ?? ""}>{r.user_email ?? "system"}</td>
                  <td className="px-2.5 py-1.5 text-zinc-300 max-w-[200px] truncate" title={r.endpoint ?? ""}>{r.endpoint ?? r.task_type ?? "—"}</td>
                  <td className="px-2.5 py-1.5 text-zinc-300 max-w-[160px] truncate" title={r.model ?? ""}>{r.model ?? "—"}</td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums text-zinc-300">{r.spans}</td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums text-zinc-300">{fmtMs(r.duration_ms)}</td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums text-zinc-400">{fmtInt(r.tokens_in)} / {fmtInt(r.tokens_out)}</td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums text-zinc-300">{r.unpriced_spans && r.cost_usd === 0 ? "unpriced" : fmtUsd(r.cost_usd)}</td>
                  <td className="px-2.5 py-1.5"><OutcomeBadge outcome={r.outcome} /></td>
                  <td className="px-2.5 py-1.5"><span className="inline-flex h-5 px-2 items-center rounded-md border border-[var(--app-border)] text-[11px] text-zinc-400">{r.fallback_served ? "fallback" : "primary"}</span></td>
                  <td className="px-2.5 py-1.5 text-right">{r.langfuse_url && <a href={r.langfuse_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} title="Open this trace in Langfuse" aria-label="Open this trace in Langfuse" className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 hover:text-white hover:bg-white/[0.06] transition-colors"><LangfuseLogo className="h-4 w-4" /></a>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-3 py-2 text-[11px] text-zinc-500 border-t border-[var(--app-border)]">
          <span>{list.data ? `${fmtInt(list.data.total)} traces` : ""}</span>
          <span className="inline-flex items-center gap-2">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="hover:text-white disabled:opacity-40">Previous</button>
            <span className="tabular-nums">{page} / {pages}</span>
            <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="hover:text-white disabled:opacity-40">Next</button>
          </span>
        </div>
      </div>
      <Link href={logsHref(filters)} className="text-[11px] text-zinc-500 hover:text-white">View as attempt-level request logs →</Link>

      <Drawer open={!!selected} onClose={() => open(null)} title="Trace" description={selected ?? undefined} width="max-w-2xl">
        {selected && <TraceDetailView traceId={selected} filters={filters} />}
      </Drawer>
    </div>
  );
}

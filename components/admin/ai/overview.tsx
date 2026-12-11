"use client";
import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Info, ExternalLink } from "lucide-react";
import { ChartPanel, TimeArea, TimeBars, TimeLines, KIT, colorAt, pivotSeries, stat, type Series } from "../ui/chart-kit";
import { api } from "@/lib/api";
import { KpiStrip, type KpiItem } from "../ui/kpi-strip";
import {
  fmtUsd, fmtInt, fmtCompact, fmtPct, fmtMs, logsHref, tickFor, labelFor,
  useSummary, useSeries, usePrevSeries, mergePrevious, densify, densifyRows, isMultiDay, type Filters, type Point,
} from "./shared";
import { ModelsTable } from "./models-table";
import { ActivityHeatmap } from "./activity-heatmap";

interface Insight { id: string; severity: "info" | "warning" | "critical"; title: string; detail: string }

function Insights({ filters }: { filters: Filters }) {
  const { data } = useQuery({ queryKey: ["ai-insights", filters.traffic], queryFn: () => api.get<{ insights: Insight[]; evaluated_at: string }>("/admin/ai/analytics/insights", { params: { traffic: filters.traffic } }).then((r) => r.data), staleTime: 60_000 });
  const items = data?.insights ?? [];
  return (
    <div className="rounded-xl border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] p-3.5">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[12.5px] font-medium text-white">Operational insights</h3>
        <span className="text-[11px] text-zinc-400">last 24h vs previous 7d baseline</span>
      </div>
      {items.length === 0 ? (
        <p className="text-[11.5px] text-zinc-500">Nothing unusual detected. Rules only fire when there is enough data to judge; quiet systems stay quiet.</p>
      ) : (
        <ul className="space-y-1.5">
          {items.map((i) => (
            <li key={i.id} className="flex gap-2 rounded-md bg-[var(--app-nested)] px-3 py-2 border border-[var(--app-border-strong,rgba(255,255,255,0.08))]">
              {i.severity === "info" ? <Info className="h-3.5 w-3.5 mt-0.5 text-zinc-400 shrink-0" /> : <AlertTriangle className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${i.severity === "critical" ? "text-rose-400" : "text-amber-400"}`} />}
              <div className="min-w-0"><p className="text-[12px] font-medium text-zinc-100">{i.title}</p><p className="text-[11.5px] text-zinc-400">{i.detail}</p></div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Overview({ filters }: { filters: Filters }) {
  const sum = useSummary(filters);
  const ser = useSeries(filters, "none");
  const byModel = useSeries(filters, "model");
  const byProv = useSeries(filters, "provider");
  const c = sum.data?.current, d = sum.data?.deltas_pct ?? {};
  const g = ser.data?.granularity ?? "day";
  const rawPts: Point[] = ser.data?.points ?? [];
  const pts: Point[] = densify(rawPts, ser.data?.window, g);       // evenly spaced time axis; empty buckets are real zeros for counts and spend
  const spark = (k: keyof Point) => (pts.length > 1 ? pts.map((p) => Number(p[k] ?? 0)) : undefined);

  const validationRate = c && c.successful_requests > 0
    ? Math.max(0, ((c.successful_requests - (c.invalid_outputs || 0)) / c.successful_requests) * 100)
    : c ? 100 : null;

  const kpis: KpiItem[] = [
    {
      label: "Total spend",
      value: c ? fmtUsd(c.spend_usd) : "—",
      delta: d.spend_usd ?? null,
      invertDeltaTone: true,
      sparkline: spark("spend_usd"),
      tooltip: "Total Applivo-funded AI inference cost across all providers in the selected period",
      sub: c && c.unpriced_attempts > 0 ? (
        <span className="text-amber-400">{c.unpriced_attempts} unpriced excluded</span>
      ) : c ? (
        `${fmtUsd(c.reported_cost_usd)} rep · ${fmtUsd(c.estimated_only_cost_usd)} est`
      ) : undefined,
    },
    {
      label: "Requests",
      value: c ? fmtInt(c.requests) : "—",
      delta: d.requests ?? null,
      sparkline: spark("requests"),
      tooltip: "Logical AI tasks initiated. Retries and multi-attempt fallbacks are grouped under one logical request",
      sub: c ? `${fmtInt(c.attempts)} provider attempts` : undefined,
    },
    {
      label: "HTTP success",
      value: c ? fmtPct(c.success_rate) : "—",
      delta: d.success_rate ?? null,
      tone: c?.success_rate != null && c.success_rate < 95 ? "warn" : undefined,
      sparkline: spark("success_rate"),
      tooltip: "Share of logical requests completed with HTTP 200 OK from upstream providers",
      sub: c ? `${fmtInt(c.failed_requests)} failed requests` : undefined,
    },
    {
      label: "Output valid",
      value: validationRate != null ? fmtPct(validationRate) : "—",
      tone: validationRate != null && validationRate < 98 ? "warn" : undefined,
      sparkline: spark("success_rate"),
      tooltip: "Share of successful HTTP responses that satisfied JSON schema and application validation criteria",
      sub: c ? `${fmtInt(c.invalid_outputs || 0)} invalid outputs` : undefined,
    },
    {
      label: "Token volume",
      value: c ? fmtCompact(c.tokens_total) : "—",
      delta: d.tokens_in ?? null,
      sparkline: spark("tokens_total"),
      tooltip: "Total input and output tokens consumed across all model invocations",
      sub: c ? `${fmtCompact(c.tokens_in)} in · ${fmtCompact(c.tokens_out)} out` : undefined,
    },
    {
      label: "Cost / req",
      value: c?.cost_per_request_usd != null ? fmtUsd(c.cost_per_request_usd) : "—",
      delta: d.cost_per_request_usd ?? null,
      invertDeltaTone: true,
      sparkline: spark("cost_per_request_usd"),
      tooltip: "Mean cost per priced request across the active filter scope",
      sub: c?.cost_per_1k_requests_usd != null ? `${fmtUsd(c.cost_per_1k_requests_usd)} / 1k` : "no priced reqs",
    },
    {
      label: "Latency (p50)",
      value: c ? fmtMs(c.latency_p50_ms) : "—",
      delta: d.latency_p50_ms ?? null,
      invertDeltaTone: true,
      sparkline: spark("latency_p50_ms"),
      tooltip: "Median response latency for successful upstream provider attempts",
      sub: c ? `p95 ${fmtMs(c.latency_p95_ms)} · avg ${fmtMs(c.latency_avg_ms)}` : undefined,
    },
    {
      label: "Cache hit rate",
      value: c ? fmtPct(c.cache_hit_rate) : "—",
      delta: d.cache_hit_rate ?? null,
      sparkline: spark("cache_hit_rate"),
      tooltip: "Proportion of input tokens served from provider prompt cache",
      sub: c ? `${fmtCompact(c.tokens_cached)} cached tokens` : undefined,
    },
    {
      label: "Fallback rate",
      value: c ? fmtPct(c.fallback_rate) : "—",
      delta: d.fallback_rate ?? null,
      invertDeltaTone: true,
      sparkline: spark("fallback_rate"),
      tooltip: "Share of requests that failed over to a secondary backup provider or model",
      sub: c ? `${fmtInt(c.fallback_requests)} fallback calls` : undefined,
    },
    {
      label: "Active models",
      value: c ? fmtInt(c.active_models) : "—",
      sparkline: spark("requests"),
      tooltip: "Distinct models and upstream providers utilized during the selected timeframe",
      sub: c ? `${fmtInt(c.active_providers)} upstream providers` : undefined,
    },
  ];

  const prev = usePrevSeries(filters, filters.compare);
  const merged = mergePrevious(pts, prev.data ? densify(prev.data.points, prev.data.window, g) : undefined, prev.data?.spanMs, ["spend_usd", "requests", "tokens_total", "latency_p50_ms", "cost_per_request_usd"]);
  const cmp = filters.compare && merged.hasPrev;          // comparison needs a real previous period; otherwise the overlay is simply absent
  const errProps = { error: ser.isError ? "The analytics request failed." : null, onRetry: () => { ser.refetch(); } };
  const prevSeries = (key: string, name = "Previous period"): Series => ({ key: `prev_${key}`, name, color: KIT.muted, dashed: true, compareOf: key });
  const empty = !ser.isLoading && rawPts.length === 0;
  const xFmt = tickFor(g, isMultiDay(ser.data?.window)), labelFmt = labelFor(g);
  const sum_ = (k: keyof Point) => pts.reduce((a, p) => a + Number(p[k] ?? 0), 0);
  const per = g === "hour" ? "hour" : "day";
  const spendByModel = pivotSeries(byModel.data?.points ?? [], (p) => p.spend_usd);
  const reqByProv = pivotSeries(byProv.data?.points ?? [], (p) => p.requests);
  spendByModel.rows = densifyRows(spendByModel.rows, spendByModel.keys, byModel.data?.window, g);
  reqByProv.rows = densifyRows(reqByProv.rows, reqByProv.keys, byProv.data?.window, g);
  const mkSeries = (pv: ReturnType<typeof pivotSeries>, fmt: (n: number) => string): Series[] => pv.keys.map((k, i) => ({ key: k, name: k, color: colorAt(i), total: fmt(pv.totals.get(k) ?? 0) }));
  const withTotal = (list: [string, string, string, keyof Point][]): Series[] => list.map(([key, name, color, k]) => ({ key, name, color, total: fmtCompact(sum_(k)) }));
  const spendStat = stat(pts.map((p) => p.spend_usd));
  const reqStat = stat(pts.map((p) => p.requests));
  const failPts = pts.map((p) => ({ ...p, fail_pct: p.success_rate == null ? null : Number((100 - p.success_rate).toFixed(2)), uncached: Math.max(0, p.tokens_in - p.tokens_cached) }));

  return (
    <div className="space-y-3">
      <KpiStrip items={kpis} columns={5} />
      {sum.data?.previous == null && sum.data && <p className="text-[11px] text-zinc-500 -mt-1">No data in the previous period, so change indicators are hidden rather than estimated.</p>}
      <Insights filters={filters} />
      <ActivityHeatmap filters={filters} />
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartPanel title="Spend" subtitle="Applivo-funded cost, provider-reported vs estimated" value={c ? fmtUsd(c.spend_usd) : undefined} delta={d.spend_usd} invertDelta
          stats={[{ label: `Avg / ${per}`, value: fmtUsd(spendStat.avg) }, { label: "Peak", value: fmtUsd(spendStat.peak) }]}
          series={cmp ? [{ key: "spend_usd", name: "Spend", color: KIT.violet, total: fmtUsd(sum_("spend_usd")) }, prevSeries("spend_usd")] : [{ key: "reported_cost_usd", name: "Reported", color: KIT.violet, total: fmtUsd(sum_("reported_cost_usd")) }, { key: "estimated_only_cost_usd", name: "Estimated", color: KIT.info, total: fmtUsd(sum_("estimated_only_cost_usd")) }]}
          loading={ser.isLoading} empty={empty} {...errProps}>
          {(h) => cmp
            ? <TimeArea data={merged.rows as never} hidden={h} xFmt={xFmt} labelFmt={labelFmt} yFmt={(n) => fmtUsd(n)} yWidth={54} valueFmt={(v) => fmtUsd(v)}
                compare={{ spend_usd: "prev_spend_usd" }} series={[{ key: "spend_usd", name: "Spend", color: KIT.violet }, prevSeries("spend_usd")]} />
            : <TimeArea data={pts as never} stacked hidden={h} xFmt={xFmt} labelFmt={labelFmt} yFmt={(n) => fmtUsd(n)} yWidth={54} valueFmt={(v) => fmtUsd(v)} total
                series={[{ key: "reported_cost_usd", name: "Reported", color: KIT.violet }, { key: "estimated_only_cost_usd", name: "Estimated", color: KIT.info }]} />}
        </ChartPanel>
        <ChartPanel title="Spend by model" subtitle="Top 6 models, the rest grouped" value={c ? fmtUsd(c.spend_usd) : undefined}
          series={mkSeries(spendByModel, fmtUsd)} loading={byModel.isLoading} empty={(byModel.data?.points.length ?? 0) === 0}>
          {(h) => <TimeBars data={spendByModel.rows} stacked hidden={h} xFmt={xFmt} labelFmt={labelFmt} yFmt={(n) => fmtUsd(n)} yWidth={54} valueFmt={(v) => fmtUsd(v)}
            series={spendByModel.keys.map((k, i) => ({ key: k, name: k, color: colorAt(i) }))} />}
        </ChartPanel>
        <ChartPanel title="Requests" subtitle="Logical requests; a retry or fallback is still one request" value={c ? fmtInt(c.requests) : undefined} delta={d.requests}
          stats={[{ label: `Avg / ${per}`, value: fmtInt(Math.round(reqStat.avg)) }, { label: "Peak", value: fmtInt(reqStat.peak) }]}
          series={cmp ? [{ key: "requests", name: "Requests", color: KIT.info, total: fmtCompact(sum_("requests")) }, prevSeries("requests")] : withTotal([["primary_requests", "Primary", KIT.info, "primary_requests"], ["fallback_requests", "Via fallback", KIT.warn, "fallback_requests"], ["failed_requests", "Failed", KIT.bad, "failed_requests"]])}
          loading={ser.isLoading} empty={empty} {...errProps}>
          {(h) => cmp
            ? <TimeArea data={merged.rows as never} hidden={h} xFmt={xFmt} labelFmt={labelFmt} yFmt={fmtCompact} valueFmt={(v) => fmtInt(v)}
                compare={{ requests: "prev_requests" }} series={[{ key: "requests", name: "Requests", color: KIT.info }, prevSeries("requests")]} />
            : <TimeBars data={pts as never} stacked hidden={h} xFmt={xFmt} labelFmt={labelFmt} yFmt={fmtCompact} valueFmt={(v) => fmtInt(v)}
                series={[{ key: "primary_requests", name: "Primary", color: KIT.info }, { key: "fallback_requests", name: "Via fallback", color: KIT.warn }, { key: "failed_requests", name: "Failed", color: KIT.bad }]} />}
        </ChartPanel>
        <ChartPanel title="Requests by provider" subtitle="Logical requests per provider" value={c ? fmtInt(c.requests) : undefined}
          series={mkSeries(reqByProv, fmtInt)} loading={byProv.isLoading} empty={(byProv.data?.points.length ?? 0) === 0}>
          {(h) => <TimeBars data={reqByProv.rows} stacked hidden={h} xFmt={xFmt} labelFmt={labelFmt} yFmt={fmtCompact} valueFmt={(v) => fmtInt(v)}
            series={reqByProv.keys.map((k, i) => ({ key: k, name: k, color: colorAt(i) }))} />}
        </ChartPanel>
        <ChartPanel title="Tokens" subtitle="Input and output tokens" value={c ? fmtCompact(c.tokens_total) : undefined} delta={d.tokens_in}
          stats={[{ label: "In", value: fmtCompact(c?.tokens_in) }, { label: "Out", value: fmtCompact(c?.tokens_out) }]}
          series={cmp ? [{ key: "tokens_total", name: "Total tokens", color: KIT.info, total: fmtCompact(sum_("tokens_total")) }, prevSeries("tokens_total")] : withTotal([["tokens_in", "Input", KIT.info, "tokens_in"], ["tokens_out", "Output", KIT.good, "tokens_out"]])} loading={ser.isLoading} empty={empty} {...errProps}>
          {(h) => cmp
            ? <TimeArea data={merged.rows as never} hidden={h} xFmt={xFmt} labelFmt={labelFmt} yFmt={fmtCompact} valueFmt={(v) => fmtInt(v)}
                compare={{ tokens_total: "prev_tokens_total" }} series={[{ key: "tokens_total", name: "Total tokens", color: KIT.info }, prevSeries("tokens_total")]} />
            : <TimeArea data={pts as never} stacked hidden={h} xFmt={xFmt} labelFmt={labelFmt} yFmt={fmtCompact} valueFmt={(v) => fmtInt(v)} total
                series={[{ key: "tokens_in", name: "Input", color: KIT.info }, { key: "tokens_out", name: "Output", color: KIT.good }]} />}
        </ChartPanel>
        <ChartPanel title="Prompt caching" subtitle="Cached input tokens ÷ input tokens" value={c ? fmtPct(c.cache_hit_rate) : undefined} delta={d.cache_hit_rate}
          stats={[{ label: "Cached", value: fmtCompact(c?.tokens_cached) }]}
          series={[{ key: "tokens_cached", name: "Cached", color: KIT.cyan, total: fmtCompact(sum_("tokens_cached")) }, { key: "uncached", name: "Uncached", color: KIT.muted, total: fmtCompact(Math.max(0, sum_("tokens_in") - sum_("tokens_cached"))) }]}
          loading={ser.isLoading} empty={empty} {...errProps}>
          {(h) => <TimeArea data={failPts as never} stacked hidden={h} xFmt={xFmt} labelFmt={labelFmt} yFmt={fmtCompact} valueFmt={(v) => fmtInt(v)} total
            series={[{ key: "tokens_cached", name: "Cached", color: KIT.cyan }, { key: "uncached", name: "Uncached", color: KIT.muted }]} />}
        </ChartPanel>
        <ChartPanel title="Latency" subtitle="Successful attempts, p50 and p95" value={c ? fmtMs(c.latency_p50_ms) : undefined} delta={d.latency_p50_ms} invertDelta
          stats={[{ label: "p95", value: fmtMs(c?.latency_p95_ms) }, { label: "Avg", value: fmtMs(c?.latency_avg_ms) }]}
          series={[{ key: "latency_p50_ms", name: "p50", color: KIT.info }, { key: "latency_p95_ms", name: "p95", color: KIT.warn }, ...(cmp ? [prevSeries("latency_p50_ms", "Previous p50")] : [])]}
          loading={ser.isLoading} {...errProps} empty={empty || !pts.some((p) => p.latency_p50_ms != null)} emptyText="No successful attempts with latency in this selection">
          {(h) => <TimeLines data={(cmp ? merged.rows : pts) as never} hidden={h} xFmt={xFmt} labelFmt={labelFmt} yFmt={fmtMs} yWidth={48} valueFmt={(v) => fmtMs(v)}
            compare={cmp ? { latency_p50_ms: "prev_latency_p50_ms" } : undefined}
            series={[{ key: "latency_p50_ms", name: "p50", color: KIT.info }, { key: "latency_p95_ms", name: "p95", color: KIT.warn }, ...(cmp ? [prevSeries("latency_p50_ms", "Previous p50")] : [])]} />}
        </ChartPanel>
        <ChartPanel title="Success vs failure" subtitle="Logical requests" value={c ? fmtPct(c.success_rate) : undefined} delta={d.success_rate}
          stats={[{ label: "Failed", value: fmtInt(c?.failed_requests) }]}
          series={withTotal([["successful_requests", "Succeeded", KIT.good, "successful_requests"], ["failed_requests", "Failed", KIT.bad, "failed_requests"]])} loading={ser.isLoading} empty={empty} {...errProps}>
          {(h) => <TimeBars data={pts as never} stacked hidden={h} xFmt={xFmt} labelFmt={labelFmt} yFmt={fmtCompact} valueFmt={(v) => fmtInt(v)}
            series={[{ key: "successful_requests", name: "Succeeded", color: KIT.good }, { key: "failed_requests", name: "Failed", color: KIT.bad }]} />}
        </ChartPanel>
        <ChartPanel title="Cost per request" subtitle="Buckets with priced requests only" value={c?.cost_per_request_usd != null ? fmtUsd(c.cost_per_request_usd) : "—"} delta={d.cost_per_request_usd} invertDelta
          stats={[{ label: "Per 1k", value: c?.cost_per_1k_requests_usd != null ? fmtUsd(c.cost_per_1k_requests_usd) : "—" }]}
          loading={ser.isLoading} {...errProps} empty={empty || !pts.some((p) => p.cost_per_request_usd != null)} emptyText="No priced requests in this selection">
          <TimeLines data={(cmp ? merged.rows : pts) as never} peak xFmt={xFmt} labelFmt={labelFmt} yFmt={(n) => fmtUsd(n)} yWidth={58} valueFmt={(v) => fmtUsd(v)}
            compare={cmp ? { cost_per_request_usd: "prev_cost_per_request_usd" } : undefined}
            series={[{ key: "cost_per_request_usd", name: "Cost / request", color: KIT.violet }, ...(cmp ? [prevSeries("cost_per_request_usd")] : [])]} />
        </ChartPanel>
        <ChartPanel title="Fallback and failure rate" subtitle="Share of requests, percent" value={c ? fmtPct(c.fallback_rate) : undefined} delta={d.fallback_rate} invertDelta
          stats={[{ label: "Failed", value: fmtPct(c?.success_rate == null ? null : 100 - c.success_rate) }]}
          series={[{ key: "fallback_rate", name: "Fallback", color: KIT.warn }, { key: "fail_pct", name: "Failed", color: KIT.bad }]} loading={ser.isLoading} empty={empty} {...errProps}>
          {(h) => <TimeLines data={failPts as never} hidden={h} xFmt={xFmt} labelFmt={labelFmt} yFmt={(n) => `${n}%`} valueFmt={(v) => fmtPct(v)}
            series={[{ key: "fallback_rate", name: "Fallback", color: KIT.warn }, { key: "fail_pct", name: "Failed", color: KIT.bad }]} />}
        </ChartPanel>
      </div>
      <ModelsTable filters={filters} limit={8} />
      <div className="flex justify-end">
        <Link href={logsHref(filters)} className="inline-flex items-center gap-1 text-[12px] text-zinc-400 hover:text-white">
          Open matching request logs <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}

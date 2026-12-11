"use client";
import React from "react";
import { ChartPanel, TimeArea, TimeLines, KIT } from "../ui/chart-kit";
import { fmtUsd, fmtInt, fmtCompact, fmtPct, fmtMs, tickFor, labelFor, densify, isMultiDay, useSeries, useSummary, Delta, type Filters, type Totals } from "./shared";

const ROWS: { key: keyof Totals; label: string; fmt: (n: number | null) => string; invert?: boolean }[] = [
  { key: "spend_usd", label: "Spend", fmt: (n) => (n == null ? "—" : fmtUsd(n)), invert: true },
  { key: "requests", label: "Requests", fmt: (n) => fmtInt(n) },
  { key: "success_rate", label: "Success rate", fmt: (n) => fmtPct(n) },
  { key: "tokens_total", label: "Tokens", fmt: (n) => fmtCompact(n) },
  { key: "cost_per_request_usd", label: "Cost / request", fmt: (n) => (n == null ? "—" : fmtUsd(n)), invert: true },
  { key: "latency_p50_ms", label: "Latency p50", fmt: (n) => fmtMs(n), invert: true },
  { key: "latency_p95_ms", label: "Latency p95", fmt: (n) => fmtMs(n), invert: true },
  { key: "cache_hit_rate", label: "Cache hit rate", fmt: (n) => fmtPct(n) },
  { key: "fallback_rate", label: "Fallback rate", fmt: (n) => fmtPct(n), invert: true },
];

export function Trends({ filters }: { filters: Filters }) {
  const sum = useSummary(filters);
  const ser = useSeries(filters, "none");
  const g = ser.data?.granularity ?? "day";
  const rawPts = ser.data?.points ?? [];
  const pts = densify(rawPts, ser.data?.window, g);
  const empty = !ser.isLoading && rawPts.length === 0;
  const xFmt = tickFor(g, isMultiDay(ser.data?.window));
  const cur = sum.data?.current, prev = sum.data?.previous, d = sum.data?.deltas_pct ?? {};
  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] overflow-hidden">
        <div className="px-3.5 pt-3 pb-2"><h3 className="text-[13.5px] font-semibold text-white">Period over period</h3>
          <p className="text-[12px] text-zinc-400">{sum.data ? `${sum.data.window.since?.slice(0, 10)} → ${sum.data.window.until?.slice(0, 10)} vs the equal-length period before` : ""}</p></div>
        <table className="w-full text-[13px]">
          <thead className="h-8 border-y border-white/[0.06] text-[11.5px] font-medium text-zinc-400 normal-case"><tr>
            <th className="px-3.5 py-1.5 text-left font-medium">Metric</th><th className="px-2.5 py-1.5 text-right font-medium">This period</th>
            <th className="px-2.5 py-1.5 text-right font-medium">Previous</th><th className="px-3.5 py-1.5 text-right font-medium">Change</th></tr></thead>
          <tbody className="divide-y divide-white/[0.04]">
            {ROWS.map((r) => (
              <tr key={r.key} className="h-9 hover:bg-white/[0.02] transition-colors">
                <td className="px-3.5 py-2 text-zinc-300">{r.label}</td>
                <td className="px-2.5 py-2 text-right tabular-nums text-zinc-100 font-medium">{cur ? r.fmt(cur[r.key] as number | null) : "—"}</td>
                <td className="px-2.5 py-2 text-right tabular-nums text-zinc-500">{prev ? r.fmt(prev[r.key] as number | null) : "—"}</td>
                <td className="px-3.5 py-2 text-right"><Delta pct={d[r.key as string]} invert={r.invert} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="px-3.5 py-2 text-[11.5px] text-zinc-500">Success and cache rates change by relative %, not percentage points. Change is blank when the previous period has no data.</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartPanel title="Spend trend" subtitle="Applivo-funded cost"
          value={cur ? fmtUsd(cur.spend_usd) : undefined} valueLabel="This period"
          comparisonValue={prev?.spend_usd != null ? fmtUsd(prev.spend_usd) : undefined} comparisonLabel="Previous period"
          delta={d.spend_usd} invertDelta loading={ser.isLoading} empty={empty}>
          <TimeArea data={pts as never} xFmt={xFmt} labelFmt={labelFor(g)} yFmt={(n) => fmtUsd(n)} yWidth={54} valueFmt={(v) => fmtUsd(v)} series={[{ key: "spend_usd", name: "Spend", color: KIT.violet }]} />
        </ChartPanel>
        <ChartPanel title="Latency trend" subtitle="Successful attempts"
          value={cur ? fmtMs(cur.latency_p50_ms) : undefined} valueLabel="This period p50"
          comparisonValue={prev?.latency_p50_ms != null ? fmtMs(prev.latency_p50_ms) : undefined} comparisonLabel="Previous p50"
          delta={d.latency_p50_ms} invertDelta
          stats={[{ label: "p95", value: fmtMs(cur?.latency_p95_ms) }]}
          series={[{ key: "latency_p50_ms", name: "p50", color: KIT.info }, { key: "latency_p95_ms", name: "p95", color: KIT.warn }]}
          loading={ser.isLoading} empty={empty || !pts.some((p) => p.latency_p50_ms != null)}>
          {(h) => <TimeLines data={pts as never} hidden={h} xFmt={xFmt} labelFmt={labelFor(g)} yFmt={fmtMs} yWidth={48} valueFmt={(v) => fmtMs(v)}
            series={[{ key: "latency_p50_ms", name: "p50", color: KIT.info }, { key: "latency_p95_ms", name: "p95", color: KIT.warn }]} />}
        </ChartPanel>
        <ChartPanel title="Success rate trend" subtitle="Share of logical requests"
          value={cur ? fmtPct(cur.success_rate) : undefined} valueLabel="This period"
          comparisonValue={prev?.success_rate != null ? fmtPct(prev.success_rate) : undefined} comparisonLabel="Previous period"
          delta={d.success_rate} loading={ser.isLoading} empty={empty}>
          <TimeLines data={pts as never} xFmt={xFmt} labelFmt={labelFor(g)} yFmt={(n) => `${n}%`} valueFmt={(v) => fmtPct(v)} series={[{ key: "success_rate", name: "Success", color: KIT.good }]} />
        </ChartPanel>
        <ChartPanel title="Cache hit trend" subtitle="Cached input tokens ÷ input tokens"
          value={cur ? fmtPct(cur.cache_hit_rate) : undefined} valueLabel="This period"
          comparisonValue={prev?.cache_hit_rate != null ? fmtPct(prev.cache_hit_rate) : undefined} comparisonLabel="Previous period"
          delta={d.cache_hit_rate}
          loading={ser.isLoading} empty={empty || !pts.some((p) => p.cache_hit_rate != null)}>
          <TimeLines data={pts as never} xFmt={xFmt} labelFmt={labelFor(g)} yFmt={(n) => `${n}%`} valueFmt={(v) => fmtPct(v)} series={[{ key: "cache_hit_rate", name: "Cache hit", color: KIT.cyan }]} />
        </ChartPanel>
      </div>
    </div>
  );
}

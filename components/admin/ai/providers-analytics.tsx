"use client";
import React from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { ChartPanel, TimeBars, TimeLines, colorAt, pivotSeries } from "../ui/chart-kit";
import { api } from "@/lib/api";
import { SegmentedControl } from "../ui/segmented-control";
import {
  apiParams, useFilters, useSeries, tickFor, labelFor, densifyRows, isMultiDay,
  fmtUsd, fmtInt, fmtMs, fmtPct, type Filters, type Totals,
} from "./shared";

interface ProviderRow extends Totals {
  provider: string; last_success: string | null; last_error: string | null; avg_daily_spend_7d_usd: number;
  error_breakdown: { error_class: string; status_code: number | null; count: number }[];
}

const ago = (iso: string | null) => {
  if (!iso) return "never";
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  return m < 1 ? "just now" : m < 60 ? `${m}m ago` : m < 2880 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
};

/** Per-provider reliability, cost and runway from the usage ledger. Runway needs a real balance AND recent spend. */
export function ProviderAnalytics({ openrouterRemaining }: { openrouterRemaining?: number | null }) {
  const [f, setF] = useFilters();
  const filters: Filters = { ...f, provider: "", model: "", task: "" };
  const { data } = useQuery({
    queryKey: ["ai-providers-analytics", filters],
    queryFn: () => api.get<{ rows: ProviderRow[] }>("/admin/ai/analytics/providers", { params: apiParams(filters) }).then((r) => r.data.rows),
    staleTime: 30_000, placeholderData: keepPreviousData,
  });
  const byProv = useSeries(filters, "provider");
  const g = byProv.data?.granularity ?? "day";
  const lat = pivotSeries(byProv.data?.points ?? [], (p) => p.latency_p95_ms ?? 0);
  const fail = pivotSeries(byProv.data?.points ?? [], (p) => p.failed_requests);
  lat.rows = densifyRows(lat.rows, [], byProv.data?.window, g);       // latency of a quiet bucket is unknown, not 0ms
  fail.rows = densifyRows(fail.rows, fail.keys, byProv.data?.window, g);
  const failTotal = [...fail.totals.values()].reduce((a, b) => a + b, 0);
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[13.5px] font-semibold text-white">Provider analytics</h3>
        <SegmentedControl options={[{ label: "7d", value: "7" }, { label: "30d", value: "30" }, { label: "90d", value: "90" }]}
          value={f.range === "custom" || f.range === "1" ? "7" : f.range} onChange={(v) => setF({ range: v as Filters["range"] })} />
      </div>
      <div className="rounded-lg border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead className="h-8 border-b border-white/[0.06] text-[11.5px] font-medium text-zinc-400 normal-case"><tr>
            {["Provider", "Requests", "Success", "Spend", "p95", "Last success", "Last error", "Runway", "Top errors"].map((h, i) => (
              <th key={h} className={`px-2.5 py-1.5 font-medium ${i === 0 ? "text-left" : "text-right"}`}>{h}</th>))}</tr></thead>
          <tbody className="divide-y divide-white/[0.04]">
            {!data?.length && <tr><td colSpan={9} className="px-3.5 py-6 text-center text-[13px] text-zinc-500">No provider activity in this period</td></tr>}
            {data?.map((r) => {
              const isOr = r.provider === "openrouter";
              const runway = isOr && openrouterRemaining != null && openrouterRemaining > 0 && r.avg_daily_spend_7d_usd > 0 ? openrouterRemaining / r.avg_daily_spend_7d_usd : null;
              return (
                <tr key={r.provider} className="h-9 hover:bg-white/[0.02] transition-colors">
                  <td className="px-2.5 py-2 text-zinc-100 font-medium">{r.provider}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums text-zinc-300">{fmtInt(r.requests)}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums text-zinc-300">{fmtPct(r.success_rate)}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums text-zinc-300">{fmtUsd(r.spend_usd)}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums text-zinc-300">{fmtMs(r.latency_p95_ms)}</td>
                  <td className="px-2.5 py-2 text-right text-zinc-400 tabular-nums">{ago(r.last_success)}</td>
                  <td className="px-2.5 py-2 text-right text-zinc-400 tabular-nums">{ago(r.last_error)}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums text-zinc-300" title={isOr ? "Remaining balance ÷ average daily spend over the last 7 days" : "Needs a provider balance feed"}>
                    {runway != null ? `${runway.toFixed(1)}d` : isOr ? "n/a" : "no balance data"}
                  </td>
                  <td className="px-2.5 py-2 text-right text-zinc-400 max-w-[220px] truncate">
                    {r.error_breakdown.length ? r.error_breakdown.slice(0, 3).map((e) => `${e.error_class}${e.status_code ? ` ${e.status_code}` : ""} ×${e.count}`).join(", ") : "none"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartPanel title="Latency p95 by provider" subtitle="Successful attempts" series={lat.keys.map((k, i) => ({ key: k, name: k, color: colorAt(i) }))}
          loading={byProv.isLoading} empty={(byProv.data?.points.length ?? 0) === 0}>
          {(h) => <TimeLines data={lat.rows} hidden={h} xFmt={tickFor(g, isMultiDay(byProv.data?.window))} labelFmt={labelFor(g)} yFmt={fmtMs} yWidth={48} valueFmt={(v) => fmtMs(v)}
            series={lat.keys.map((k, i) => ({ key: k, name: k, color: colorAt(i) }))} />}
        </ChartPanel>
        <ChartPanel title="Failed requests by provider" subtitle="Logical requests with no successful attempt" value={fmtInt(failTotal)}
          series={fail.keys.map((k, i) => ({ key: k, name: k, color: colorAt(i), total: fmtInt(fail.totals.get(k) ?? 0) }))}
          loading={byProv.isLoading} empty={failTotal === 0} emptyText="No failed requests in this period">
          {(h) => <TimeBars data={fail.rows} stacked hidden={h} xFmt={tickFor(g, isMultiDay(byProv.data?.window))} labelFmt={labelFor(g)} yFmt={fmtInt} valueFmt={(v) => fmtInt(v)}
            series={fail.keys.map((k, i) => ({ key: k, name: k, color: colorAt(i) }))} />}
        </ChartPanel>
      </div>
    </div>
  );
}

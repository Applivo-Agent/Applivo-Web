"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { apiParams, fmtCompact, fmtInt, fmtMs, fmtPct, fmtUsd, logsHref, selectCls, type Filters } from "./shared";

const METRICS: Record<string, { label: string; fmt: (n: number | null) => string }> = {
  spend: { label: "Spend", fmt: (n) => (n == null ? "—" : fmtUsd(n)) },
  requests: { label: "Requests", fmt: fmtInt }, attempts: { label: "Attempts", fmt: fmtInt },
  tokens_total: { label: "Total tokens", fmt: fmtCompact }, tokens_in: { label: "Input tokens", fmt: fmtCompact },
  tokens_out: { label: "Output tokens", fmt: fmtCompact }, cached_tokens: { label: "Cached tokens", fmt: fmtCompact },
  error_rate: { label: "Error rate", fmt: (n) => fmtPct(n) }, cache_hit_rate: { label: "Cache hit rate", fmt: (n) => fmtPct(n) },
  latency_p50: { label: "Latency p50", fmt: fmtMs }, latency_p95: { label: "Latency p95", fmt: fmtMs },
  cost_per_request: { label: "Cost / request", fmt: (n) => (n == null ? "—" : fmtUsd(n)) },
};
const GROUPS: Record<string, string> = { model: "Model", provider: "Provider", task: "Task", endpoint: "Endpoint", date: "Day", outcome: "Outcome", routing: "Routing", upstream: "Upstream host", user: "User" };

interface Row { key: string; value: number | null; share_pct: number | null; requests: number; attempts: number; spend_usd: number; success_rate: number | null; latency_p95_ms: number | null; drill?: Record<string, string> }

export function Explore({ filters }: { filters: Filters }) {
  const [metric, setMetric] = useState("spend");
  const [groupBy, setGroupBy] = useState("model");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const params = apiParams(filters, { metric, group_by: groupBy, order, sort: "value", limit: 50 });
  const { data, isLoading, isError } = useQuery({
    queryKey: ["ai-explore", filters, metric, groupBy, order],
    queryFn: () => api.get<{ rows: Row[]; total_groups: number; metric_total: number | null }>("/admin/ai/analytics/explore", { params }).then((r) => r.data),
    staleTime: 30_000, placeholderData: keepPreviousData,
  });
  const m = METRICS[metric];
  const max = Math.max(1, ...(data?.rows ?? []).map((r) => Math.abs(r.value ?? 0)));

  async function download() {
    try {
      const res = await api.get("/admin/ai/analytics/explore/export", { params: { ...params, limit: undefined }, responseType: "blob" });
      const url = URL.createObjectURL(res.data as Blob);
      const a = document.createElement("a");
      a.href = url; a.download = `ai-${groupBy}-${metric}.csv`; a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error("Export failed"); }
  }

  return (
    <div className="rounded-lg border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] overflow-hidden">
      <div className="p-3.5 flex flex-wrap items-center gap-1.5">
        <label className="text-[11.5px] text-zinc-400">Metric</label>
        <select className={selectCls} value={metric} onChange={(e) => setMetric(e.target.value)}>{Object.entries(METRICS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
        <label className="text-[11.5px] text-zinc-400 ml-2">Group by</label>
        <select className={selectCls} value={groupBy} onChange={(e) => setGroupBy(e.target.value)}>{Object.entries(GROUPS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button className={selectCls} onClick={() => setOrder(order === "desc" ? "asc" : "desc")}>{order === "desc" ? "Highest first" : "Lowest first"}</button>
        <button onClick={download} className="ml-auto inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] text-[12px] text-zinc-300 hover:text-white transition-colors">
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      </div>
      <table className="w-full text-[13px]">
        <thead className="h-8 border-y border-white/[0.06] text-[11.5px] font-medium text-zinc-400 normal-case"><tr>
          <th className="px-3.5 py-1.5 text-left font-medium">{GROUPS[groupBy]}</th><th className="px-2.5 py-1.5 text-left font-medium w-[34%]">{m.label}</th>
          <th className="px-2.5 py-1.5 text-right font-medium">Requests</th><th className="px-2.5 py-1.5 text-right font-medium">Success</th>
          <th className="px-2.5 py-1.5 text-right font-medium">p95</th><th className="px-3.5 py-1.5" /></tr></thead>
        <tbody className="divide-y divide-white/[0.04]">
          {isLoading && <tr><td colSpan={6} className="px-3.5 py-6 text-center text-[13px] text-zinc-500">Loading…</td></tr>}
          {isError && <tr><td colSpan={6} className="px-3.5 py-6 text-center text-[13px] text-rose-400">Could not load this breakdown</td></tr>}
          {!isLoading && !isError && data?.rows.length === 0 && <tr><td colSpan={6} className="px-3.5 py-6 text-center text-[13px] text-zinc-500">No data for this selection</td></tr>}
          {data?.rows.map((r) => (
            <tr key={r.key} className="h-9 hover:bg-white/[0.02] transition-colors">
              <td className="px-3.5 py-2 text-zinc-100 font-medium truncate max-w-[240px]">{r.key}</td>
              <td className="px-2.5 py-2">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-20 rounded-full bg-zinc-800 overflow-hidden"><div className="h-full bg-zinc-400/80" style={{ width: `${Math.min(100, (Math.abs(r.value ?? 0) / max) * 100)}%` }} /></div>
                  <span className="tabular-nums text-zinc-100">{m.fmt(r.value)}</span>
                  {r.share_pct != null && <span className="text-[11.5px] text-zinc-500 tabular-nums">{r.share_pct}%</span>}
                </div>
              </td>
              <td className="px-2.5 py-2 text-right tabular-nums text-zinc-300">{fmtInt(r.requests)}</td>
              <td className="px-2.5 py-2 text-right tabular-nums text-zinc-300">{fmtPct(r.success_rate)}</td>
              <td className="px-2.5 py-2 text-right tabular-nums text-zinc-300">{fmtMs(r.latency_p95_ms)}</td>
              <td className="px-3.5 py-2 text-right">
                {r.drill && Object.keys(r.drill).length > 0 && <Link href={logsHref(filters, r.drill)} className="text-[12px] text-zinc-400 hover:text-white">Logs</Link>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {data && <p className="px-3.5 py-2 text-[11.5px] text-zinc-500">{data.total_groups > 50 ? `Showing top 50 of ${data.total_groups}; export includes more. ` : ""}Rates and latencies are per group and are not additive; shares shown only for additive metrics.</p>}
    </div>
  );
}

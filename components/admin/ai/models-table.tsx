"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { apiParams, fmtCompact, fmtInt, fmtMs, fmtPct, fmtUsd, logsHref, type Filters, type Totals } from "./shared";

export interface ModelRow extends Totals { provider: string; model: string; upstream_hosts: string[] }
type SortKey = "spend_usd" | "requests" | "success_rate" | "cost_per_request_usd" | "latency_p95_ms" | "tokens_total" | "cache_hit_rate";

const COLS: { key: SortKey; label: string; render: (r: ModelRow) => string }[] = [
  { key: "requests", label: "Requests", render: (r) => fmtInt(r.requests) },
  { key: "spend_usd", label: "Spend", render: (r) => fmtUsd(r.spend_usd) },
  { key: "cost_per_request_usd", label: "$/req", render: (r) => (r.cost_per_request_usd == null ? "—" : fmtUsd(r.cost_per_request_usd)) },
  { key: "tokens_total", label: "Tokens", render: (r) => fmtCompact(r.tokens_total) },
  { key: "success_rate", label: "Success", render: (r) => fmtPct(r.success_rate) },
  { key: "latency_p95_ms", label: "p95", render: (r) => fmtMs(r.latency_p95_ms) },
  { key: "cache_hit_rate", label: "Cache", render: (r) => fmtPct(r.cache_hit_rate) },
];

export function ModelsTable({ filters, limit, onSelect }: { filters: Filters; limit?: number; onSelect?: (m: ModelRow) => void }) {
  const { data, isLoading } = useQuery({
    queryKey: ["ai-models", filters],
    queryFn: () => api.get<{ rows: ModelRow[] }>("/admin/ai/analytics/models", { params: apiParams(filters) }).then((r) => r.data.rows),
    staleTime: 30_000, placeholderData: keepPreviousData,
  });
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "spend_usd", dir: -1 });
  const rows = [...(data ?? [])].sort((a, b) => {
    const x = a[sort.key], y = b[sort.key];
    if (x == null) return 1; if (y == null) return -1;
    return (Number(x) - Number(y)) * sort.dir;
  }).slice(0, limit);
  const th = "px-2.5 py-1.5 text-[11.5px] font-medium text-zinc-400 text-right whitespace-nowrap";
  return (
    <div className="rounded-lg border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] overflow-hidden">
      <div className="px-3.5 pt-3 pb-2 flex items-center justify-between">
        <h3 className="text-[13.5px] font-semibold text-white">Models</h3>
        <span className="text-[12px] text-zinc-400">{data ? `${data.length} model${data.length === 1 ? "" : "s"}` : ""}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead className="h-8 border-y border-white/[0.06]">
            <tr>
              <th className="px-3.5 py-1.5 text-[11.5px] font-medium text-zinc-400 text-left">Model</th>
              {COLS.map((c) => (
                <th key={c.key} className={th}>
                  <button onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key ? (s.dir === 1 ? -1 : 1) : -1 }))} className="hover:text-zinc-200">
                    {c.label}{sort.key === c.key ? (sort.dir === -1 ? " ↓" : " ↑") : ""}
                  </button>
                </th>
              ))}
              <th className={th} />
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {isLoading && <tr><td colSpan={COLS.length + 2} className="px-3.5 py-6 text-center text-[13px] text-zinc-500">Loading…</td></tr>}
            {!isLoading && rows.length === 0 && <tr><td colSpan={COLS.length + 2} className="px-3.5 py-6 text-center text-[13px] text-zinc-500">No model activity for this selection</td></tr>}
            {rows.map((r) => (
              <tr key={`${r.provider}/${r.model}`} className="h-9 hover:bg-white/[0.02] transition-colors cursor-pointer" onClick={() => onSelect?.(r)}>
                <td className="px-3.5 py-2 min-w-0">
                  <div className="text-zinc-100 font-medium truncate max-w-[260px]">{r.model}</div>
                  <div className="text-[11px] text-zinc-500">{r.provider}{r.upstream_hosts.length ? ` · via ${r.upstream_hosts.slice(0, 2).join(", ")}` : ""}</div>
                </td>
                {COLS.map((c) => <td key={c.key} className="px-2.5 py-2 text-right tabular-nums text-zinc-300">{c.render(r)}</td>)}
                <td className="px-2.5 py-2 text-right">
                  <Link onClick={(e) => e.stopPropagation()} href={logsHref({ ...filters, provider: r.provider, model: r.model })} className="text-[12px] text-zinc-400 hover:text-white">Logs</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

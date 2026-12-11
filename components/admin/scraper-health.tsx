"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";

interface SourceHealth {
  source: string;
  health: "healthy" | "degraded" | "failing" | "never_run";
  runs: number;
  completed: number;
  failed: number;
  stale_running: number;
  success_rate_pct: number | null;
  last_run_at: string | null;
  last_status: string | null;
  last_success_at: string | null;
  last_error: string | null;
}
interface RunsResponse {
  window_days: number;
  sources: SourceHealth[];
  note: string;
}

const LABEL: Record<SourceHealth["health"], string> = { healthy: "Healthy", degraded: "Degraded", failing: "Failing", never_run: "No runs recorded" };

export function ScraperHealth() {
  const q = useQuery({
    queryKey: ["admin-scraper-runs"],
    queryFn: () => api.get<RunsResponse>("/admin/jobs/scraper-runs", { params: { days: 7 } }).then((r) => r.data),
  });

  if (q.isLoading) return <p className="text-[12px] text-zinc-400" role="status">Loading scraper health…</p>;
  if (q.isError || !q.data) {
    return <p className="text-[12px] text-red-400" role="alert">{getErrorMessage(q.error, "Could not load scraper health")}</p>;
  }
  return (
    <section aria-label="Scraper health" className="rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-card)] p-4 mb-4">
      <h2 className="text-[13px] font-semibold text-white">Scraper health (last {q.data.window_days} days)</h2>
      <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {q.data.sources.map((s) => (
          <div key={s.source} data-testid={`source-${s.source}`} className="rounded-lg border border-[var(--app-border-strong)] p-2.5 text-[12px]">
            <div className="flex items-center justify-between">
              <span className="text-white capitalize">{s.source}</span>
              <span className={s.health === "failing" ? "text-red-400" : s.health === "degraded" ? "text-amber-400" : s.health === "healthy" ? "text-emerald-400" : "text-zinc-500"}>
                {LABEL[s.health]}
              </span>
            </div>
            <div className="text-zinc-400 mt-1">
              {s.runs === 0 ? "Never run in this window" : `${s.completed} completed · ${s.failed} failed${s.success_rate_pct !== null ? ` · ${s.success_rate_pct}% ok` : ""}`}
            </div>
            {s.last_error && <div className="text-red-300 mt-1 truncate" title={s.last_error}>{s.last_error}</div>}
            {s.stale_running > 0 && <div className="text-amber-300 mt-1">{s.stale_running} run(s) stuck in “running”</div>}
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-zinc-500">{q.data.note}</p>
    </section>
  );
}

"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { ConfirmDialog } from "./ui/confirm-dialog";

interface SourceHealth {
  source: string;
  health: "healthy" | "degraded" | "failing" | "never_run" | "no_jobs";
  runs: number;
  completed: number;
  failed: number;
  stale_running: number;
  success_rate_pct: number | null;
  last_run_at: string | null;
  last_status: string | null;
  last_success_at: string | null;
  last_error: string | null;
  jobs_found_total?: number;
  jobs_new_total?: number;
}
interface Collection {
  source: string;
  role: string;
  jobs: number;
  last_success_at: string | null;
  last_checked_at: string | null;
  last_error: string | null;
  fresh: boolean;
  collecting: boolean;
}
interface RunsResponse {
  window_days: number;
  sources: SourceHealth[];
  stale_running_all_time?: number;
  stale_running_by_source?: Record<string, number>;
  note: string;
  collections?: Collection[];
  collections_shared?: boolean;
}

const when = (t: string | null) => (t ? new Date(t).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "Never");

/** One line per role: users who want it share the same collection. */
function Collections({ rows, on }: { rows: Collection[]; on: boolean }) {
  return (
    <div className="mt-4 border-t border-[var(--app-border-strong)] pt-3" data-testid="collections">
      <h2 className="text-[13px] font-semibold text-white">Collections by role</h2>
      <p className="mt-0.5 text-[11px] text-zinc-400">
        {on ? "Collected when a user asks, then shared for 3 hours." : "Shared collecting is switched off: every user collects alone."}
      </p>
      {rows.length === 0 ? (
        <p className="mt-2 text-[11px] text-zinc-400">Nothing collected yet.</p>
      ) : (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[12px]">
            <thead>
              <tr className="text-[11px] text-zinc-400">
                {["Role", "Jobs", "Last collected", "State", "Last problem"].map((h) => <th key={h} scope="col" className="py-1.5 pr-3 font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={`${c.source}-${c.role}`} className="border-t border-[var(--app-border-strong)] text-zinc-300">
                  <td className="py-1.5 pr-3 font-medium capitalize text-white">{c.role}</td>
                  <td className="py-1.5 pr-3 tabular-nums">{c.jobs}</td>
                  <td className="py-1.5 pr-3 whitespace-nowrap">{when(c.last_success_at)}</td>
                  <td className="py-1.5 pr-3 whitespace-nowrap">{c.collecting ? "Collecting now" : c.last_error ? "Last try failed" : c.fresh ? "Up to date" : "Collected again on request"}</td>
                  <td className="max-w-[240px] truncate py-1.5 pr-3" title={c.last_error ?? undefined}>{c.last_error ? `${c.last_error} (${when(c.last_checked_at)})` : "None"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const LABEL: Record<SourceHealth["health"], string> = { healthy: "Healthy", degraded: "Degraded", failing: "Failing", never_run: "No runs recorded", no_jobs: "Found no jobs" };

export function ScraperHealth() {
  const qc = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const q = useQuery({
    queryKey: ["admin-scraper-runs"],
    queryFn: () => api.get<RunsResponse>("/admin/jobs/scraper-runs", { params: { days: 7 } }).then((r) => r.data),
  });

  const recover = useMutation({
    mutationFn: (reason: string) =>
      api.post<{ recovered_count: number }>("/admin/jobs/recover-stale", { reason }).then((r) => r.data),
    onSuccess: (res) => {
      toast.success(res.recovered_count > 0 ? `Recovered ${res.recovered_count} interrupted scraper run(s)` : "No stale scraper runs found");
      void qc.invalidateQueries({ queryKey: ["admin-scraper-runs"] });
    },
    onError: (err) => toast.error(getErrorMessage(err, "Recovery failed")),
  });

  if (q.isLoading) return <p className="text-[11px] text-zinc-400" role="status">Loading scraper health…</p>;
  if (q.isError || !q.data) {
    return <p className="text-[11px] text-red-400" role="alert">{getErrorMessage(q.error, "Could not load scraper health")}</p>;
  }

  const staleAllTime = q.data.stale_running_all_time ?? q.data.sources.reduce((a, s) => a + s.stale_running, 0);

  return (
    <section aria-label="Scraper health" className="rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-card)] p-4 mb-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[13px] font-semibold text-white">Scraper health (last {q.data.window_days} days)</h2>
        {staleAllTime > 0 && (
          <button
            type="button"
            disabled={recover.isPending}
            onClick={() => setConfirmOpen(true)}
            className="h-7 px-2.5 rounded-md border border-amber-500/30 bg-amber-500/10 text-[11px] font-medium text-amber-300 hover:bg-amber-500/20 disabled:opacity-50"
          >
            Recover {staleAllTime} stale run{staleAllTime === 1 ? "" : "s"}…
          </button>
        )}
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {q.data.sources.map((s) => (
          <div key={s.source} data-testid={`source-${s.source}`} className="rounded-lg border border-[var(--app-border-strong)] p-2.5 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-white capitalize">{s.source}</span>
              <span className={s.health === "failing" ? "text-red-400" : s.health === "degraded" || s.health === "no_jobs" ? "text-amber-400" : s.health === "healthy" ? "text-emerald-400" : "text-zinc-500"}>
                {LABEL[s.health]}
              </span>
            </div>
            <div className="text-zinc-400 mt-1">
              {s.runs === 0 ? "Never run in this window" : `${s.completed} completed · ${s.failed} failed${s.success_rate_pct !== null ? ` · ${s.success_rate_pct}% ok` : ""}`}
            </div>
            {s.runs > 0 && s.jobs_found_total != null && <div className="text-zinc-400 mt-0.5">{s.jobs_found_total.toLocaleString()} jobs seen · {(s.jobs_new_total ?? 0).toLocaleString()} new</div>}
            {s.last_error && <div className="text-red-300 mt-1 truncate" title={s.last_error}>{s.last_error}</div>}
            {s.stale_running > 0 && <div className="text-amber-300 mt-1">{s.stale_running} run(s) stuck in “running”</div>}
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-zinc-500">{q.data.note}</p>
      {q.data.collections && <Collections rows={q.data.collections} on={q.data.collections_shared !== false} />}

      {confirmOpen && (
        <ConfirmDialog
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          title="Recover Interrupted Scraper Runs"
          description="Marks stale 'running' scraper_runs older than 1 hour as 'failed' with an audit entry so health indicators accurately reflect completed/interrupted state. Does not delete jobs or trigger duplicate scrapes."
          requireReason
          onConfirm={async (reason) => {
            await recover.mutateAsync(reason);
          }}
        />
      )}
    </section>
  );
}

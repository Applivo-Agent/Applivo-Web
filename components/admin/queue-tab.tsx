"use client";
import React from "react";
import { Server, Cpu, AlertCircle } from "lucide-react";
import { Card, CardHeader } from "./ui/card";
import { KpiStrip, type KpiItem } from "./ui/kpi-strip";
import { StatusChip } from "./ui/status-chip";
import { queueView, type QueueStats } from "@/lib/queue-state";


export function QueueTab({ stats: rawStats, error = null, onRetry }: { stats: QueueStats | null; error?: string | null; onRetry?: () => void }) {
  const view = queueView({ stats: rawStats, error });
  if (view.kind === "loading") {
    return (
      <div className="py-6 text-center text-zinc-500 flex flex-col items-center">
        <Server className="h-4 w-4 text-zinc-500 mb-1.5 animate-pulse" />
        <p className="text-[13px] text-zinc-300">Querying queue controller...</p>
      </div>
    );
  }
  if (view.kind === "unavailable") {
    return (
      <div className="p-4 rounded-lg bg-amber-500/[0.06] border border-amber-500/20 text-center space-y-2" role="alert">
        <AlertCircle className="h-5 w-5 text-amber-400 mx-auto" />
        <p className="text-[13px] font-semibold text-white">Queue status unavailable</p>
        <p className="text-[12px] text-zinc-400">{view.message}. Counts are unknown, not zero.</p>
        {onRetry && <button onClick={onRetry} className="h-8 px-3 rounded-lg border border-[var(--app-border-strong)] text-[13px] text-zinc-200 hover:bg-white/[0.04]">Retry</button>}
      </div>
    );
  }
  const stats = view.stats;

  const kpis: KpiItem[] = [
    {
      id: "pending",
      label: "Queued Applications",
      value: stats.pending.toLocaleString(),
      subtext: "Waiting for worker pickup",
    },
    {
      id: "applying",
      label: "Applying Now",
      value: stats.applying.toLocaleString(),
      subtext: "Active in browser automation",
    },
    {
      id: "failed",
      label: "Failed Applications",
      value: stats.failed.toLocaleString(),
      subtext: "Terminated with error",
    },
    {
      id: "total_jobs",
      label: "Jobs in Database",
      value: stats.total_jobs.toLocaleString(),
      subtext: "Scraped opportunities",
    },
  ];

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      <div>
        <h1 className="text-[length:var(--fs-title)] font-normal leading-7 text-white tracking-[-0.01em]">Queue &amp; Background Workers</h1>
        <p className="text-[12px] text-zinc-400 mt-0.5 truncate">
          Celery task distribution, concurrency limits, and scheduled recurring jobs.
        </p>
      </div>

      <KpiStrip items={kpis} />

      {/* Workers and Scheduler Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Workers Column (2 cols) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[13.5px] font-semibold text-white flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-zinc-400" />
              <span>Celery Worker Cluster</span>
            </h2>
            <span className="text-[12px] tabular-nums text-zinc-400">
              {view.workersKnown ? `${stats.celery_workers.length} nodes registered` : "Worker count unknown"}
            </span>
          </div>

          {stats.celery_error ? (
            <div className="p-2.5 rounded-lg bg-rose-500/[0.08] border border-rose-500/20 text-[12px] text-rose-300">
              <div className="flex items-center gap-1.5 font-semibold mb-0.5">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Worker Inspection Failure</span>
              </div>
              <p>{stats.celery_error}</p>
            </div>
          ) : stats.celery_workers.length === 0 ? (
            <div className="p-4 rounded-lg bg-amber-500/[0.06] border border-amber-500/20 text-center">
              <AlertCircle className="h-5 w-5 text-amber-400 mx-auto mb-1.5" />
              <p className="text-[13px] font-semibold text-white">No active workers responded</p>
              <p className="text-[12px] text-zinc-400 mt-0.5">
                Background tasks are currently stalled. Check Celery daemon health in System Health.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {stats.celery_workers.map((worker) => (
                <div
                  key={worker.name}
                  className="p-3 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] hover:border-white/10 transition-colors space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[12px] font-mono font-medium text-white truncate" title={worker.name}>
                        {worker.name}
                      </div>
                      <div className="text-[10.5px] text-zinc-500">Celery Node</div>
                    </div>
                    <StatusChip
                      status={worker.status === "active" || worker.status === "online" ? "healthy" : "down"}
                      label={worker.status || "online"}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-white/[0.04]">
                    <div>
                      <div className="text-[10px] text-zinc-500 font-medium">Concurrency</div>
                      <div className="text-[13px] font-semibold text-white tabular-nums mt-0.5">{worker.concurrency}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-zinc-500 font-medium">Running</div>
                      <div className="text-[13px] font-semibold text-emerald-400 tabular-nums mt-0.5">{worker.active_tasks}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-zinc-500 font-medium">Reserved</div>
                      <div className="text-[13px] font-semibold text-zinc-300 tabular-nums mt-0.5">{worker.reserved_tasks}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Scheduler Column (1 col) */}
        <div>
          <Card>
            <CardHeader
              title="Periodic Scheduler"
              description="Beat scheduler task execution"
              action={
                <StatusChip
                  status={stats.scheduler_running ? "running" : "down"}
                  label={stats.scheduler_running ? "Running" : "Offline"}
                />
              }
            />

            <div className="mt-2 space-y-1.5">
              {stats.scheduled_tasks.length === 0 ? (
                <div className="py-4 text-center text-zinc-500 text-[12px]">
                  No scheduled tasks registered
                </div>
              ) : (
                stats.scheduled_tasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.04] flex items-center justify-between gap-2.5 text-[12px]"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-zinc-200 truncate text-[12px]">{task.name ?? task.id}</div>
                      <div className="text-[10.5px] text-zinc-500 font-mono">ID: {task.id}</div>
                    </div>
                    <span className="text-[10.5px] text-zinc-400 tabular-nums shrink-0">
                      {task.next_run ? `next ${task.next_run}` : "on demand"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

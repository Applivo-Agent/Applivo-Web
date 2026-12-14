"use client";
import React from "react";
import { Server, Cpu, AlertCircle, Globe, Clock } from "lucide-react";
import { Card, CardHeader } from "./ui/card";
import { KpiStrip, type KpiItem } from "./ui/kpi-strip";
import { StatusChip } from "./ui/status-chip";
import { queueView, type QueueStats } from "@/lib/queue-state";

function fmtRelative(iso?: string | null): string {
  if (!iso) return "never";
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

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
  const comp = stats.companion;
  const cq = comp?.queue;
  const cc = comp?.connectivity;

  const kpis: KpiItem[] = [
    {
      id: "pending",
      label: "Companion Queue",
      value: (cq?.total_queued ?? stats.pending).toLocaleString(),
      subtext: cq
        ? `${cq.awaiting_pickup} awaiting pickup · ${cq.assigned_to_run} in active runs`
        : "Owned by Chrome Companion extension",
    },
    {
      id: "applying",
      label: "Applying Now",
      value: stats.applying.toLocaleString(),
      subtext: "Active in Chrome Companion / Cloud Apply",
    },
    {
      id: "failed",
      label: "Failed Applications",
      value: stats.failed.toLocaleString(),
      subtext: cq ? `${cq.item_failures_total} run-item execution failures` : "Terminated with error",
      tone: stats.failed > 0 ? "warn" : undefined,
    },
    {
      id: "connected",
      label: "Connected Companions",
      value: cc ? cc.connected_users.toLocaleString() : "—",
      subtext: cc
        ? `${cc.active_extension_sessions} live sessions (${cc.recently_active_tokens_24h} active 24h / ${cc.paired_tokens_total} paired)`
        : `${stats.total_jobs.toLocaleString()} scraped jobs`,
    },
  ];

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      <div>
        <h1 className="text-[length:var(--fs-title)] font-normal leading-7 text-white tracking-[-0.01em]">Queue &amp; Background Workers</h1>
        <p className="text-[12px] text-zinc-400 mt-0.5 truncate">
          Execution separation between the Chrome Companion application queue, Celery Beat scheduler, and Celery background queues.
        </p>
      </div>

      <KpiStrip items={kpis} />

      {/* Chrome Companion Queue & Live Connectivity */}
      {comp && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <Card>
            <CardHeader
              title="Chrome Companion Application Queue"
              description="Candidate QUEUED items wait for the user's paired Chrome Companion — Celery does not submit them"
              action={<StatusChip status={cq && cq.older_than_30d > 0 ? "warning" : "neutral"} label="Extension Owned" />}
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[10.5px] text-zinc-400">&gt; 24 hours</div>
                <div className="text-[15px] font-semibold text-white tabular-nums mt-0.5">{cq!.older_than_24h}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[10.5px] text-zinc-400">&gt; 7 days</div>
                <div className="text-[15px] font-semibold text-amber-300 tabular-nums mt-0.5">{cq!.older_than_7d}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[10.5px] text-zinc-400">&gt; 30 days</div>
                <div className="text-[15px] font-semibold text-rose-300 tabular-nums mt-0.5">{cq!.older_than_30d}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[10.5px] text-zinc-400">Last Drain</div>
                <div className="text-[12.5px] font-medium text-zinc-200 mt-1 truncate" title={cq!.last_successful_drain_at ?? undefined}>
                  {fmtRelative(cq!.last_successful_drain_at)}
                </div>
              </div>
            </div>

            <div className="mt-2.5 p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05] text-[11.5px] text-zinc-400 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-zinc-300">
                <span className="font-medium">Execution lanes:</span>
                <span className="px-1.5 py-0.5 rounded bg-white/[0.04] font-mono text-[10.5px]">Chrome Companion: active</span>
                <span className="px-1.5 py-0.5 rounded bg-white/[0.04] font-mono text-[10.5px]">
                  Cloud Apply: {comp.execution_lanes.cloud_apply_enabled ? "enabled" : "disabled"}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white/[0.04] font-mono text-[10.5px]">
                  Celery: {comp.execution_lanes.celery_background_queues.join(", ")}
                </span>
              </div>
              <p className="text-zinc-500">{comp.retention_policy.policy_summary}</p>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Extension Connectivity &amp; Drain Telemetry"
              description={`Live connected = heartbeat within ${cc!.heartbeat_ttl_seconds}s (distinct from paired historical tokens)`}
              action={
                <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                  <Globe className="h-3.5 w-3.5" />
                  <span>{cc!.active_runs} active runs</span>
                </span>
              }
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2 text-[12px]">
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[10.5px] text-zinc-400">Last Heartbeat</div>
                <div className="font-medium text-white mt-0.5">{fmtRelative(cc!.last_heartbeat_at)}</div>
                <div className="text-[10px] text-zinc-500">Any seen: {fmtRelative(cc!.last_seen_any_at)}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[10.5px] text-zinc-400">Queue Drains</div>
                <div className="font-semibold text-white tabular-nums mt-0.5">{cc!.successful_queue_drains}</div>
                <div className="text-[10px] text-zinc-500">{cc!.failed_executions} item failures</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[10.5px] text-zinc-400">Pickup Latency / Density</div>
                <div className="font-medium text-white tabular-nums mt-0.5">
                  {cc!.avg_pickup_latency_seconds != null ? `${Math.round(cc!.avg_pickup_latency_seconds)}s` : "—"}
                </div>
                <div className="text-[10px] text-zinc-500">
                  {cc!.avg_apps_per_session != null ? `${cc!.avg_apps_per_session} apps/session` : "no completed runs"}
                </div>
              </div>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
              <span className="text-zinc-500">Active versions:</span>
              {cc!.extension_version_distribution.length === 0 ? (
                <span>No live extension sessions reporting version</span>
              ) : (
                cc!.extension_version_distribution.map((v) => (
                  <span key={v.version} className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.06] font-mono text-zinc-200">
                    v{v.version} ({v.count})
                  </span>
                ))
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Workers and Celery Beat Scheduler Grid */}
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
                Celery background tasks (scraping, analysis, emails, expiry sweeps) are not executing. Note: Chrome Companion applications use the extension queue above.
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

        {/* Celery Beat Scheduler Column (1 col) */}
        <div>
          <Card>
            <CardHeader
              title="Celery Beat Scheduler"
              description={
                stats.scheduler_error
                  ? stats.scheduler_error
                  : stats.last_heartbeat_at
                  ? `Last heartbeat ${fmtRelative(stats.last_heartbeat_at)}`
                  : "Awaiting Celery Beat heartbeat"
              }
              action={
                <StatusChip
                  status={stats.scheduler_running ? "running" : "down"}
                  label={stats.scheduler_running ? "Running" : "Stopped"}
                />
              }
            />

            <div className="mt-2 space-y-1.5 max-h-[380px] overflow-y-auto no-scrollbar">
              {stats.scheduled_tasks.length === 0 ? (
                <div className="py-4 text-center text-zinc-500 text-[12px]">
                  No periodic tasks registered
                </div>
              ) : (
                stats.scheduled_tasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.04] space-y-1 text-[12px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-200 truncate text-[12px]">{task.name ?? task.id}</span>
                      {task.last_status && (
                        <StatusChip
                          status={task.last_status === "success" ? "success" : "failed"}
                          label={task.last_status}
                        />
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px] text-zinc-500">
                      <span className="font-mono">{task.schedule ?? task.id}{task.queue ? ` · ${task.queue}` : ""}</span>
                      <span className="inline-flex items-center gap-1 tabular-nums text-zinc-400">
                        <Clock className="h-3 w-3" />
                        {task.last_run_at ? fmtRelative(task.last_run_at) : task.next_run ? `next ${fmtRelative(task.next_run)}` : "never run"}
                        {task.duration_ms != null ? ` (${task.duration_ms}ms)` : ""}
                      </span>
                    </div>
                    {(task.consecutive_failures ?? 0) > 0 && (
                      <div className="text-[10.5px] text-rose-300 truncate" title={task.last_error ?? undefined}>
                        {task.consecutive_failures} consecutive failure(s): {task.last_error}
                      </div>
                    )}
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

"use client";
import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Server, Cpu, AlertCircle, Globe, ChevronDown } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Card, CardHeader } from "./ui/card";
import { KpiStrip, type KpiItem } from "./ui/kpi-strip";
import { SearchInput } from "./ui/search-input";
import { StatusChip, type StatusTone } from "./ui/status-chip";
import {
  CLOUD_QUEUE, duration, nextRun, pickTasks, queueView, relative,
  type QueueStats, type ScheduledTaskTelemetry, type TaskFilter, type TaskRun, type TaskState, type WorkerNode,
} from "@/lib/queue-state";

const STATE: Record<TaskState, { label: string; tone: StatusTone }> = {
  scheduled: { label: "Scheduled", tone: "neutral" }, due: { label: "Due now", tone: "info" }, running: { label: "Running", tone: "info" }, overdue: { label: "Overdue", tone: "warning" },
  missed: { label: "Missed", tone: "danger" }, disabled: { label: "Disabled", tone: "neutral" }, unknown: { label: "Unknown", tone: "neutral" },
};
const RESULT: Record<string, { label: string; tone: StatusTone }> = {
  success: { label: "Succeeded", tone: "success" }, failed: { label: "Failed", tone: "danger" }, retrying: { label: "Retrying", tone: "warning" },
};
const NODE: Record<WorkerNode["status"], { label: string; tone: StatusTone; title: string }> = {
  online: { label: "Online", tone: "success", title: "It answered just now" }, busy: { label: "Busy", tone: "info", title: "It works on a task and cannot answer meanwhile" },
  silent: { label: "No answer", tone: "warning", title: "It did not answer, but gave a sign of life in the last 90 seconds" }, offline: { label: "Offline", tone: "danger", title: "No answer and no sign of life" },
};
const SHOWN = 10;
const tile = "p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05] min-w-0";
const known = (v: number | null | undefined) => (v === null || v === undefined ? "Unknown" : v.toLocaleString());
const full = (iso?: string | null) => (iso ? new Date(iso).toLocaleString() : undefined);
const runtime = (ms?: number | null) => (ms === null || ms === undefined ? "unknown" : ms < 1000 ? `${ms} ms` : ms < 60000 ? `${(ms / 1000).toFixed(1)} s` : duration(ms / 1000));

/** Times move on between two answers of the server. */
function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function Fact({ label, children, title }: { label: string; children: React.ReactNode; title?: string }) {
  return (
    <div className="min-w-0" title={title}>
      <div className="text-[11px] text-zinc-500">{label}</div>
      <div className="text-[11px] text-zinc-200 tabular-nums break-words">{children}</div>
    </div>
  );
}

function Runs({ id }: { id: string }) {
  const q = useQuery({ queryKey: ["admin-task-history", id], queryFn: () => api.get<{ runs: TaskRun[] }>(`/admin/queue/tasks/${encodeURIComponent(id)}/history`).then((r) => r.data.runs), staleTime: 30_000 });
  if (!q.data) return <p className="text-[11px] text-zinc-500">{q.isError ? "The past runs could not be read." : "Reading the past runs…"}</p>;
  if (!q.data.length) return <p className="text-[11px] text-zinc-500">No run was recorded yet.</p>;
  return (
    <ul className="divide-y divide-white/[0.04]" aria-label="Past runs">
      {q.data.map((r, n) => (
        <li key={`${r.at}${n}`} className="py-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] tabular-nums text-zinc-300">
          <StatusChip status={r.result} tone={RESULT[r.result]?.tone ?? "neutral"} label={RESULT[r.result]?.label ?? r.result} />
          <span>{full(r.at)}</span><span className="text-zinc-500">{runtime(r.duration_ms)}</span>{r.error && <span className="text-rose-300 break-words min-w-0">{r.error}</span>}
        </li>
      ))}
    </ul>
  );
}

function TaskRow({ task: t, now }: { task: ScheduledTaskTelemetry; now: number }) {
  const [open, setOpen] = useState(false);
  const state = STATE[t.state ?? "unknown"];
  const result = t.last_status ? RESULT[t.last_status] ?? { label: t.last_status, tone: "neutral" as const } : null;
  const since = t.counted_since ? `Counted since ${full(t.counted_since)}` : undefined;
  return (
    <li>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="w-full py-2 grid grid-cols-[1fr_auto] md:grid-cols-[minmax(0,1.6fr)_96px_minmax(0,1.3fr)_minmax(0,1fr)_16px] items-center gap-x-4 gap-y-1 text-left text-[11px]">
        <span className="min-w-0"><span className="block text-[12px] text-zinc-200 truncate">{t.name}</span><span className="block text-zinc-400">{t.schedule}</span></span>
        <span className="justify-self-end md:justify-self-start"><StatusChip status={t.state ?? "unknown"} tone={state.tone} label={state.label} /></span>
        <span className="text-zinc-300 tabular-nums min-w-0" title={full(t.last_run_at)}>
          {result ? <><span className="text-zinc-500">Last </span><span className={result.tone === "danger" ? "text-rose-300" : result.tone === "warning" ? "text-amber-300" : undefined}>{result.label.toLowerCase()}</span> {relative(t.last_run_at, now)}</> : t.state === "unknown" ? "Last run unknown" : "Never ran"}
        </span>
        <span className="text-zinc-300 tabular-nums" title={full(t.next_run)}><span className="text-zinc-500">Next </span>{nextRun(t, now)}</span>
        <ChevronDown aria-hidden className={cn("hidden md:block h-3.5 w-3.5 text-zinc-500 transition-transform", open && "rotate-180")} />
      </button>
      {(t.consecutive_failures ?? 0) > 0 && <p className="-mt-1 pb-2 text-[11px] text-rose-300 truncate" title={t.last_error ?? undefined}>{t.consecutive_failures} failed in a row: {t.last_error}</p>}
      {open && (
        <div className="mb-2.5 p-3 rounded-lg bg-white/[0.02] border border-white/[0.05] space-y-3">
          {t.state === "missed" && <p className="text-[11px] text-rose-300">Planned for {full(t.expected_at)}, but it did not run{(t.missed_runs ?? 0) > 1 ? ` (${(t.missed_runs ?? 0) >= 100 ? "100 or more" : t.missed_runs} times by now)` : ""}.</p>}
          {t.state === "overdue" && <p className="text-[11px] text-amber-300">It should have started {relative(t.expected_at, now)}.</p>}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <Fact label="Last execution">{full(t.last_run_at) ?? "never"}</Fact><Fact label="Last success">{full(t.last_success_at) ?? "never"}</Fact>
            <Fact label="Took">{t.last_run_at ? runtime(t.duration_ms) : "—"}</Fact><Fact label="Next execution">{t.next_run && new Date(t.next_run).getTime() > now ? full(t.next_run) : nextRun(t, now)}</Fact>
            <Fact label="Failures in a row">{t.consecutive_failures ?? 0}</Fact><Fact label="Failures / successes / retries" title={since}>{known(t.total_failures)} / {known(t.total_successes)} / {known(t.total_retries)}</Fact>
          </div>
          {t.last_error && !(t.consecutive_failures ?? 0) && <p className="text-[11px] text-amber-300 break-words">{t.last_error}</p>}
          <Runs id={t.id} />
          <details className="text-[11px] text-zinc-400">
            <summary className="cursor-pointer select-none">Technical details</summary>
            <div className="mt-2 grid grid-cols-2 lg:grid-cols-5 gap-3">
              <Fact label="Schedule expression">{t.expression ?? "none"}</Fact><Fact label="Time zone of the plan">{t.timezone ?? "unknown"}</Fact><Fact label="Queue">{t.queue ?? "unknown"}</Fact>
              <Fact label="In the plan">{t.enabled === false ? "Disabled" : "Enabled"}</Fact><Fact label="Task">{t.task ?? t.id}</Fact>
            </div>
          </details>
        </div>
      )}
    </li>
  );
}

function WorkerCard({ w, now }: { w: WorkerNode; now: number }) {
  const n = NODE[w.status];
  const facts: [string, React.ReactNode][] = [
    ["Concurrency", known(w.concurrency)], ["Running", known(w.active_tasks)], ["Reserved", known(w.reserved_tasks)], ["Completed", known(w.completed_tasks)], ["Failed", known(w.failed_tasks)],
    ["Retried", known(w.retried_tasks)], ["Uptime", w.uptime_seconds === null ? "Unknown" : duration(w.uptime_seconds)], ["Last heartbeat", w.last_heartbeat_at ? relative(w.last_heartbeat_at, now) : "Unknown"],
  ];
  return (
    <div className="p-3 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] hover:border-white/10 transition-colors space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[12px] text-white truncate" title={w.name}>{w.name}</div>
          <div className="text-[11px] text-zinc-500 break-words">{w.queues ? `Takes ${w.queues.join(", ")}` : "Queues unknown"}</div>
        </div>
        <span title={n.title} className="shrink-0"><StatusChip status={w.status} tone={n.tone} label={n.label} /></span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1.5 border-t border-white/[0.04]">{facts.map(([label, v]) => <Fact key={label} label={label}>{v}</Fact>)}</div>
    </div>
  );
}

function Pick({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="h-8 px-2 max-w-full rounded-md bg-[var(--app-card)] border border-[var(--app-border-strong)] text-[11px] text-zinc-300 outline-none">
      <option value="">{label}</option>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select>
  );
}

export function QueueTab({ stats: rawStats, error = null, onRetry }: { stats: QueueStats | null; error?: string | null; onRetry?: () => void }) {
  const now = useNow();
  const [filter, setFilter] = useState<TaskFilter>({ text: "", lane: "", queue: "", worker: "", status: "" });
  const [all, setAll] = useState(false);
  const view = queueView({ stats: rawStats, error });
  if (view.kind === "loading") {
    return (
      <div className="py-6 text-center text-zinc-500 flex flex-col items-center">
        <Server className="h-4 w-4 text-zinc-500 mb-1.5 animate-pulse" />
        <p className="text-[12px] text-zinc-300">Querying queue controller...</p>
      </div>
    );
  }
  if (view.kind === "unavailable") {
    return (
      <div className="p-4 rounded-lg bg-amber-500/[0.06] border border-amber-500/20 text-center space-y-2" role="alert">
        <AlertCircle className="h-5 w-5 text-amber-400 mx-auto" />
        <p className="text-[12px] font-semibold text-white">Queue status unavailable</p>
        <p className="text-[11px] text-zinc-400">{view.message}. Counts are unknown, not zero.</p>
        {onRetry && <button onClick={onRetry} className="h-8 px-3 rounded-lg border border-[var(--app-border-strong)] text-[12px] text-zinc-200 hover:bg-white/[0.04]">Retry</button>}
      </div>
    );
  }
  const stats = view.stats;
  const comp = stats.companion;
  const cq = comp?.queue;
  const cc = comp?.connectivity;

  const nodes: WorkerNode[] = stats.worker_nodes ?? stats.celery_workers.map((w) => ({
    ...w, status: "online", last_heartbeat_at: null, queues: null, uptime_seconds: null, completed_tasks: null, failed_tasks: null, retried_tasks: null,
  }));
  const lane = filter.lane;
  const filtered = Object.values(filter).some(Boolean);
  const set = (k: keyof TaskFilter) => (v: string) => setFilter((f) => ({ ...f, [k]: v }));
  const tasks = pickTasks(stats.scheduled_tasks, nodes, filter);
  const wanted = lane === "cloud" ? CLOUD_QUEUE : filter.queue;
  const workers = nodes.filter((w) => (!filter.worker || w.name === filter.worker) && (!wanted || (w.queues ?? []).includes(wanted)));
  const queues = [...new Set([...Object.keys(stats.waiting_tasks ?? {}), ...stats.scheduled_tasks.map((t) => t.queue ?? "default")])].sort();
  const count = (state: TaskState) => stats.scheduled_tasks.filter((t) => t.state === state).length;
  const summary = [["missed", "missed"], ["overdue", "overdue"], ["running", "running"], ["due", "due now"], ["unknown", "unknown"], ["scheduled", "scheduled"], ["disabled", "disabled"]]
    .map(([k, word]) => [count(k as TaskState), word] as const).filter(([n]) => n > 0).map(([n, word]) => `${n} ${word}`).join(" · ");
  const waiting = Object.entries(stats.waiting_tasks ?? {}).filter(([q, n]) => (!wanted || q === wanted) && n > 0);
  const rows = all || filtered ? tasks : tasks.filter((t, n) => n < SHOWN || ["missed", "overdue"].includes(t.state ?? "") || t.last_status === "failed");

  const kpis: KpiItem[] = [
    {
      id: "pending",
      label: "Extension Queue",
      value: (cq?.total_queued ?? stats.pending).toLocaleString(),
      subtext: cq
        ? `${cq.awaiting_pickup} awaiting pickup · ${cq.assigned_to_run} in active runs`
        : "Owned by Applivo extension",
    },
    {
      id: "applying",
      label: "Applying Now",
      value: stats.applying.toLocaleString(),
      subtext: "Active in the Applivo extension / Cloud Apply",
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
      label: "Connected Extensions",
      value: cc ? cc.connected_users.toLocaleString() : "—",
      subtext: cc
        ? `${cc.active_extension_sessions} live sessions (${cc.recently_active_tokens_24h} active 24h / ${cc.paired_tokens_total} paired)`
        : `${stats.total_jobs.toLocaleString()} scraped jobs`,
    },
  ];

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      <div>
        <h1 className="text-[16px] font-semibold leading-6 tracking-tight text-white">Queue &amp; Background Workers</h1>
        <p className="mt-0.5 text-[12px] text-zinc-400">
          Execution separation between the Chrome extension application queue, Celery Beat scheduler, and Celery background queues.
        </p>
      </div>

      <KpiStrip items={kpis} />

      <div className="flex flex-wrap items-center gap-2" role="search" aria-label="Filters">
        <SearchInput value={filter.text} onSearch={set("text")} placeholder="Search scheduled tasks…" label="Search scheduled tasks" className="w-full sm:w-64" />
        <Pick label="All lanes" value={lane} onChange={set("lane")} options={[["companion", "Applivo extension"], ["cloud", "Cloud Apply"], ["background", "Background tasks"]]} />
        <Pick label="All queues" value={filter.queue} onChange={set("queue")} options={queues.map((q) => [q, q])} />
        <Pick label="All workers" value={filter.worker} onChange={set("worker")} options={nodes.map((w) => [w.name, w.name])} />
        <Pick label="Every status" value={filter.status} onChange={set("status")} options={[...(Object.keys(STATE) as TaskState[]).map((k): [string, string] => [k, STATE[k].label]), ["failed", "Last run failed"]]} />
        {filtered && <button type="button" onClick={() => setFilter({ text: "", lane: "", queue: "", worker: "", status: "" })} className="h-8 px-2 text-[11px] text-zinc-400 hover:text-white">Clear</button>}
      </div>

      {/* Extension Queue & Live Connectivity */}
      {comp && (!lane || lane === "companion") && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <Card>
            <CardHeader
              title="Extension Application Queue"
              description="Candidate QUEUED items wait for the user's paired Applivo extension — Celery does not submit them"
              action={<StatusChip status={cq && cq.older_than_30d > 0 ? "warning" : "neutral"} label="Extension Owned" />}
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[11px] text-zinc-400">&gt; 24 hours</div>
                <div className="text-[14px] font-semibold text-white tabular-nums mt-0.5">{cq!.older_than_24h}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[11px] text-zinc-400">&gt; 7 days</div>
                <div className="text-[14px] font-semibold text-amber-300 tabular-nums mt-0.5">{cq!.older_than_7d}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[11px] text-zinc-400">&gt; 30 days</div>
                <div className="text-[14px] font-semibold text-rose-300 tabular-nums mt-0.5">{cq!.older_than_30d}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[11px] text-zinc-400">Last Drain</div>
                <div className="text-[12px] font-medium text-zinc-200 mt-1 truncate" title={cq!.last_successful_drain_at ?? undefined}>
                  {relative(cq!.last_successful_drain_at, now)}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
              {([
                ["Oldest waiting", cq!.oldest_queued_at === undefined ? "Unknown" : cq!.oldest_queued_at ? duration((now - new Date(cq!.oldest_queued_at).getTime()) / 1000) : "None", full(cq!.oldest_queued_at)],
                ["Being filled in", known(cq!.active_executions), "Applications the extension has in hand right now"],
                ["Tried again", known(cq!.retried_total), "Retried by an admin, or picked up by the extension more than once"],
                ["Failed executions", known(cq!.item_failures_total), `${cq!.failed_runs_total} whole runs ended without finishing`],
              ] as const).map(([label, v, title]) => (
                <div key={label} className={tile} title={title}>
                  <div className="text-[11px] text-zinc-400">{label}</div><div className="text-[14px] font-semibold text-white tabular-nums mt-0.5 truncate">{v}</div>
                </div>
              ))}
            </div>

            <div className="mt-2.5 p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05] text-[11px] text-zinc-400 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-zinc-300">
                <span className="font-medium">Execution lanes:</span>
                <span className="px-1.5 py-0.5 rounded bg-white/[0.04] tabular-nums text-[11px]">Applivo extension: active</span>
                <span className="px-1.5 py-0.5 rounded bg-white/[0.04] tabular-nums text-[11px]">
                  Cloud Apply: {comp.execution_lanes.cloud_apply_enabled ? "enabled" : "disabled"}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white/[0.04] tabular-nums text-[11px]">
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
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2 text-[11px]">
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[11px] text-zinc-400">Last Heartbeat</div>
                <div className="font-medium text-white mt-0.5">{relative(cc!.last_heartbeat_at, now)}</div>
                <div className="text-[11px] text-zinc-500">Any seen: {relative(cc!.last_seen_any_at, now)}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[11px] text-zinc-400">Queue Drains</div>
                <div className="font-semibold text-white tabular-nums mt-0.5">{cc!.successful_queue_drains}</div>
                <div className="text-[11px] text-zinc-500">{cc!.failed_executions} item failures</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                <div className="text-[11px] text-zinc-400">Pickup Latency / Density</div>
                <div className="font-medium text-white tabular-nums mt-0.5">
                  {cc!.avg_pickup_latency_seconds != null ? duration(cc!.avg_pickup_latency_seconds) : "—"}
                </div>
                <div className="text-[11px] text-zinc-500">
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
                  <span key={v.version} className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.06] tabular-nums text-zinc-200">
                    v{v.version} ({v.count})
                  </span>
                ))
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Workers and Celery Beat */}
      {lane !== "companion" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[13px] font-semibold text-white flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-zinc-400" />
              <span>Celery Worker Cluster</span>
            </h2>
            <span className="text-[11px] tabular-nums text-zinc-400">
              {view.workersKnown ? `${nodes.filter((w) => w.status !== "offline").length} of ${nodes.length} running` : "Worker count unknown"}
              {" · "}{stats.waiting_tasks == null ? "waiting tasks unknown" : waiting.length ? `waiting: ${waiting.map(([q, n]) => `${n} in ${q}`).join(", ")}` : "no tasks waiting"}
            </span>
          </div>

          {lane === "cloud" && comp && !comp.execution_lanes.cloud_apply_enabled && (
            <p className="p-2.5 rounded-lg border border-[var(--app-border)] text-[11px] text-zinc-400">Cloud Apply is switched off. Its queue ({CLOUD_QUEUE}) only serves the Internshala sign-in.</p>
          )}

          {stats.celery_error && (
            <div className="p-2.5 rounded-lg bg-rose-500/[0.08] border border-rose-500/20 text-[11px] text-rose-300" role="alert">
              <div className="flex items-center gap-1.5 font-semibold mb-0.5"><AlertCircle className="h-3.5 w-3.5" /><span>Worker Inspection Failure</span></div>
              <p>{stats.celery_error}</p>
            </div>
          )}
          {!stats.celery_error && nodes.every((w) => w.status === "offline") ? (
            <div className="p-4 rounded-lg bg-amber-500/[0.06] border border-amber-500/20 text-center">
              <AlertCircle className="h-5 w-5 text-amber-400 mx-auto mb-1.5" />
              <p className="text-[12px] font-semibold text-white">No active workers responded</p>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Celery background tasks (scraping, analysis, emails, expiry sweeps) are not executing. Note: Chrome extension applications use the extension queue above.
              </p>
            </div>
          ) : null}
          {workers.length > 0 ? <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">{workers.map((w) => <WorkerCard key={w.name} w={w} now={now} />)}</div>
            : nodes.length > 0 && <p className="text-[11px] text-zinc-400">No worker matches the filters.</p>}

          <Card>
            <CardHeader
              title="Celery Beat Scheduler"
              description={stats.scheduler_error ? stats.scheduler_error : stats.last_heartbeat_at ? `Last heartbeat ${relative(stats.last_heartbeat_at, now)}` : "Awaiting Celery Beat heartbeat"}
              action={<StatusChip status={stats.scheduler_error ? "unknown" : stats.scheduler_running ? "running" : "down"} tone={stats.scheduler_error ? "neutral" : stats.scheduler_running ? "success" : "danger"} label={stats.scheduler_error ? "Unknown" : stats.scheduler_running ? "Running" : "Stopped"} />}
            />
            <p className="text-[11px] text-zinc-400 tabular-nums">
              {summary || "No periodic tasks registered"}{stats.timezone && `. Schedules are in ${stats.timezone}, dates in your own time.`}
            </p>
            {tasks.length > 0 ? <ul aria-label="Scheduled tasks" className="mt-1.5 divide-y divide-white/[0.05]">{rows.map((t) => <TaskRow key={t.id} task={t} now={now} />)}</ul>
              : stats.scheduled_tasks.length > 0 && <p className="py-4 text-center text-[11px] text-zinc-400">No scheduled task matches the filters.</p>}
            {!filtered && (all || rows.length < tasks.length) && (
              <button type="button" onClick={() => setAll(!all)} className="mt-1 text-[11px] text-zinc-400 hover:text-white">{all ? "Show fewer" : `Show all ${tasks.length} tasks`}</button>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

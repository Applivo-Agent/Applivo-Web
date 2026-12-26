/** Decides what the admin Queue page may show. A failed request is NEVER turned into a successful zero. */
export interface ScheduledTaskTelemetry {
  id: string;
  name: string;
  task?: string;
  queue?: string;
  /** In words. The technical form is `expression`. */
  schedule?: string;
  expression?: string | null;
  timezone?: string;
  enabled?: boolean;
  state?: TaskState;
  expected_at?: string | null;
  late_seconds?: number | null;
  missed_runs?: number;
  running_since?: string | null;
  last_success_at?: string | null;
  /** null: nothing was counted yet, which is not the same as zero. */
  total_failures?: number | null;
  total_successes?: number | null;
  total_retries?: number | null;
  counted_since?: string | null;
  next_run: string | null;
  last_run_at?: string | null;
  last_status?: string | null;
  duration_ms?: number | null;
  consecutive_failures?: number;
  last_error?: string | null;
}

export type TaskState = "scheduled" | "due" | "running" | "overdue" | "missed" | "disabled" | "unknown";

export interface TaskRun { at: string; result: string; duration_ms: number | null; error: string | null }

/** null means: no worker reported it. */
export interface WorkerNode {
  name: string;
  status: "online" | "busy" | "silent" | "offline";
  last_heartbeat_at: string | null;
  concurrency: number | null;
  active_tasks: number | null;
  reserved_tasks: number | null;
  queues: string[] | null;
  uptime_seconds: number | null;
  completed_tasks: number | null;
  failed_tasks: number | null;
  retried_tasks: number | null;
}

export interface CompanionTelemetry {
  queue: {
    owner: string;
    total_queued: number;
    older_than_24h: number;
    older_than_7d: number;
    older_than_30d: number;
    assigned_to_run: number;
    awaiting_pickup: number;
    applying_now: number;
    failed_applications_total: number;
    item_failures_total: number;
    failed_runs_total: number;
    last_successful_drain_at: string | null;
    oldest_queued_at?: string | null;
    active_executions?: number;
    retried_total?: number;
  };
  execution_lanes: {
    chrome_companion_apply: boolean;
    cloud_apply_enabled: boolean;
    celery_background_queues: string[];
    note: string;
  };
  connectivity: {
    heartbeat_ttl_seconds: number;
    connected_users: number;
    active_extension_sessions: number;
    active_runs: number;
    recently_active_tokens_24h: number;
    paired_tokens_total: number;
    last_heartbeat_at: string | null;
    last_seen_any_at: string | null;
    extension_version_distribution: { version: string; count: number }[];
    avg_pickup_latency_seconds: number | null;
    successful_queue_drains: number;
    failed_executions: number;
    avg_apps_per_session: number | null;
  };
  retention_policy: {
    orphaned_threshold_days: number;
    orphaned_count: number;
    auto_mutation_enabled: boolean;
    policy_summary: string;
  };
}

export interface QueueStats {
  pending: number;
  applying: number;
  failed: number;
  total_jobs: number;
  queue_owner?: string;
  scheduled_tasks: ScheduledTaskTelemetry[];
  scheduler_type?: string;
  scheduler_running: boolean;
  last_heartbeat_at?: string | null;
  heartbeat_age_seconds?: number | null;
  scheduler_error?: string | null;
  celery_workers: { name: string; status: string; concurrency: number; active_tasks: number; reserved_tasks: number }[];
  worker_nodes?: WorkerNode[];
  waiting_tasks?: Record<string, number> | null;
  timezone?: string;
  celery_error?: string | null;
  companion?: CompanionTelemetry;
}

export type QueueView =
  | { kind: "loading" }
  | { kind: "unavailable"; message: string }
  | { kind: "ok"; stats: QueueStats; workersKnown: boolean };

export function queueView(input: { stats: QueueStats | null; error: string | null }): QueueView {
  if (input.error) return { kind: "unavailable", message: input.error };      // an error always wins over any stale numbers
  if (!input.stats) return { kind: "loading" };
  return { kind: "ok", stats: input.stats, workersKnown: !input.stats.celery_error };
}

export function duration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} s`;
  if (s < 3600) return `${Math.floor(s / 60)} min`;
  if (s < 86400) return s % 3600 < 60 ? `${Math.floor(s / 3600)} h` : `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`;
  return `${Math.floor(s / 86400)} day${s < 172800 ? "" : "s"}`;
}

/** "5 min ago" or "in 5 min". A future time used to come out as "0s ago", because the past was assumed. */
export function relative(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return "never";
  const s = (new Date(iso).getTime() - now) / 1000;
  if (Number.isNaN(s)) return "unknown";
  if (Math.abs(s) < 1) return "now";
  return s > 0 ? `in ${duration(s)}` : `${duration(-s)} ago`;
}

/** The text for "Next". A time that has passed since the page asked is due, not next. */
export function nextRun(t: ScheduledTaskTelemetry, now = Date.now()): string {
  if (t.state === "disabled") return "—";
  if (t.state === "unknown") return "unknown";
  if (t.next_run && new Date(t.next_run).getTime() > now) return relative(t.next_run, now);
  return t.next_run || t.state === "due" ? "due now" : t.state === "overdue" || t.state === "missed" || t.state === "running" ? "as soon as possible" : "unknown";
}

export interface TaskFilter { text: string; lane: string; queue: string; worker: string; status: string }
const ORDER: TaskState[] = ["missed", "overdue", "running", "due", "unknown", "scheduled", "disabled"];
export const CLOUD_QUEUE = "apply";

/** What needs a look comes first, then what runs next. */
export function pickTasks(tasks: ScheduledTaskTelemetry[], workers: WorkerNode[], f: TaskFilter): ScheduledTaskTelemetry[] {
  const served = workers.find((w) => w.name === f.worker)?.queues;
  const words = f.text.toLowerCase().split(/\s+/).filter(Boolean);
  const bad = (t: ScheduledTaskTelemetry) => (t.last_status === "failed" ? 0 : 1);
  return tasks
    .filter((t) => {
      const hay = `${t.name} ${t.id} ${t.task ?? ""}`.toLowerCase();
      return words.every((w) => hay.includes(w)) && (!f.queue || t.queue === f.queue) && (!f.worker || (served ?? []).includes(t.queue ?? "")) && f.lane !== "companion"
        && (f.lane !== "cloud" || t.queue === CLOUD_QUEUE) && (!f.status || (f.status === "failed" ? t.last_status === "failed" : t.state === f.status));
    })
    .sort((a, b) => bad(a) - bad(b) || ORDER.indexOf(a.state ?? "unknown") - ORDER.indexOf(b.state ?? "unknown") || (a.next_run ?? "9").localeCompare(b.next_run ?? "9") || a.name.localeCompare(b.name));
}

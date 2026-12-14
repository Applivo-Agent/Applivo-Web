/** Decides what the admin Queue page may show. A failed request is NEVER turned into a successful zero. */
export interface ScheduledTaskTelemetry {
  id: string;
  name: string;
  task?: string;
  queue?: string;
  schedule?: string;
  next_run: string | null;
  last_run_at?: string | null;
  last_status?: string | null;
  duration_ms?: number | null;
  consecutive_failures?: number;
  last_error?: string | null;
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

"use client";
import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Shield } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { ApplicationsList, JobsList, UsersList, PaymentsList, SubscriptionsList } from "@/components/admin/list-tabs";
import { AuditLogs } from "@/components/admin/audit-logs";
import { FeatureFlags } from "@/components/admin/feature-flags";
import { LLMObservability } from "@/components/admin/llm-observability";
import { DashboardTab, type ApplicationItem, type AuditLogItem } from "@/components/admin/dashboard-tab";
import type { CompanionTelemetry, QueueStats } from "@/lib/queue-state";
import { BotTab } from "@/components/admin/bot-tab";
import { QueueTab } from "@/components/admin/queue-tab";
import { ErrorsTab, type FailedJob } from "@/components/admin/errors-tab";
import { AnalyticsTab } from "@/components/admin/analytics-tab";
import { SettingsTab } from "@/components/admin/settings-tab";
import { healthQuery } from "@/components/admin/queries";

export type Tab =
  | "dashboard"
  | "ai-metrics"
  | "users"
  | "subscriptions"
  | "payments"
  | "applications"
  | "jobs"
  | "bot"
  | "queue"
  | "errors"
  | "analytics"
  | "features"
  | "audit"
  | "settings";

interface Stats {
  total_users: number;
  active_users: number;
  total_subscriptions: number;
  active_subscriptions: number;
  trial_users?: number;
  paid_users?: number;
  total_revenue: number;
  revenue_this_month: number;
  total_applications: number;
  applications_this_month: number;
  duplicate_active_subscriptions?: number;
  jobs_scraped: number;
}

interface BotStats {
  applications_today: number;
  success_rate: number | null;
  submission_success_rate?: number | null;
  success_rate_basis?: { submitted: number; failed: number };
  failed: number;
  queue_size: number;
  status: string;
}


interface SystemHealth {
  overall: string;
  checked_at: string;
  components: { name: string; status: string; latency_ms: number | null; detail: string }[];
}

interface AnalyticsData {
  applications_by_day: { date: string; count: number }[];
  submitted_by_day?: { date: string; count: number }[];
  revenue_by_day: { date: string; amount: number }[];
  users_by_day: { date: string; count: number }[];
}

const read = <T,>(url: string, params?: Record<string, unknown>) => () => api.get<T>(url, { params }).then((r) => r.data);

const FAILED_KEY = ["admin-queue-failed"];

function Unavailable({ what, error, onRetry }: { what: string; error: unknown; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/20 bg-amber-500/[0.06] px-3 py-2 text-[12px] text-zinc-200">
      <span>{what} could not be loaded: {getErrorMessage(error, "the request failed")}. Counts are unknown, not zero.</span>
      <button onClick={onRetry} className="h-7 px-2.5 rounded-md border border-[var(--app-border-strong)] text-[11px] hover:bg-white/[0.04]">Retry</button>
    </div>
  );
}

export function AdminConsole({ tab: activeTab }: { tab: Tab }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [acting, setActing] = useState(false);
  const admin = !!user?.is_superuser;
  const dashboard = admin && activeTab === "dashboard";

  // One query per panel: each part of the page fills in as its own request returns, instead of the whole
  // page waiting for the slowest one.
  const stats = useQuery({ queryKey: ["admin-stats"], queryFn: read<Stats>("/admin/stats"), enabled: dashboard });
  const health = useQuery({ ...healthQuery<SystemHealth>(), enabled: dashboard });
  const bot = useQuery({ queryKey: ["admin-bot-status"], queryFn: read<BotStats>("/admin/automation/status"), enabled: dashboard || (admin && activeTab === "bot") });
  const queue = useQuery({ queryKey: ["admin-queue-status"], queryFn: read<QueueStats>("/admin/queue/status"), enabled: admin && activeTab === "queue", refetchInterval: 60_000 });
  const failed = useQuery({
    queryKey: FAILED_KEY,
    queryFn: () => api.get<{ failed_jobs?: FailedJob[] }>("/admin/queue/failed").then((r) => r.data.failed_jobs ?? []),
    enabled: dashboard || (admin && activeTab === "errors"),
  });
  const analytics = useQuery({ queryKey: ["admin-analytics", 7], queryFn: read<AnalyticsData>("/admin/analytics", { days: 7 }), enabled: dashboard });
  const companion = useQuery({ queryKey: ["admin-companion-status"], queryFn: read<CompanionTelemetry>("/admin/companion/status"), enabled: dashboard });
  const audit = useQuery({
    queryKey: ["admin-audit", "recent"],
    queryFn: read<{ items: AuditLogItem[] }>("/admin/audit-logs", { page: 1, page_size: 10 }),
    enabled: dashboard,
  });
  const applications = useQuery({
    queryKey: ["admin-recent-applications"],
    queryFn: read<{ items: ApplicationItem[] }>("/admin/applications", { page: 1, page_size: 10 }),
    enabled: dashboard,
  });

  const setFailedJobs: React.Dispatch<React.SetStateAction<FailedJob[]>> = (next) => {
    queryClient.setQueryData<FailedJob[]>(FAILED_KEY, (current = []) => (typeof next === "function" ? next(current) : next));
  };

  const runSystemAction = async (action: string, reason?: string) => {
    setActing(true);
    const pendingToast = action === "restart-worker" ? toast.loading("Restarting Celery worker cluster (up to 25s)…") : undefined;
    try {
      const { data } = await api.post(`/admin/system/${action}`, { reason });
      if (data.success) {
        toast.success(data.message || `${action} completed`, { id: pendingToast });
      } else {
        toast.error(data.error || `${action} did not complete`, { id: pendingToast });
      }
      void queryClient.invalidateQueries();
    } catch (err) {
      toast.error(getErrorMessage(err, "Action failed"), { id: pendingToast });
    } finally {
      setActing(false);
    }
  };

  if (!admin) {
    return (
      <div className="flex items-center justify-center min-h-[360px]">
        <div className="text-center">
          <Shield className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <h2 className="text-[13px] font-semibold text-white">Access Denied</h2>
          <p className="text-[12px] text-zinc-500 mt-1">You must be an authorized administrator to view this console.</p>
        </div>
      </div>
    );
  }

  const broken = [stats, health, bot, failed, analytics, audit, applications].filter((q) => q.isError);

  return (
    <div className="space-y-4">
      {activeTab === "dashboard" && (
        <>
          {broken.length > 0 && <Unavailable what="Part of this page" error={broken[0].error} onRetry={() => broken.forEach((q) => void q.refetch())} />}
          <DashboardTab
            stats={stats.data ?? null}
            botStats={bot.data ?? null}
            healthDetails={health.data ?? null}
            analyticsData={analytics.data ?? null}
            companionTelemetry={companion.data ?? null}
            failedJobs={failed.data ?? []}
            auditLogs={audit.data?.items ?? []}
            recentApplications={applications.data?.items ?? []}
            pending={{
              health: health.isLoading,
              analytics: analytics.isLoading,
              applications: applications.isLoading,
              activity: audit.isLoading || failed.isLoading,
            }}
            onAction={runSystemAction}
            loading={acting}
          />
        </>
      )}
      {activeTab === "ai-metrics" && <LLMObservability />}
      {activeTab === "users" && <UsersList />}
      {activeTab === "subscriptions" && <SubscriptionsList />}
      {activeTab === "payments" && <PaymentsList />}
      {activeTab === "applications" && <ApplicationsList />}
      {activeTab === "jobs" && <JobsList />}
      {activeTab === "bot" && (bot.isError ? <Unavailable what="Bot status" error={bot.error} onRetry={() => void bot.refetch()} /> : <BotTab stats={bot.data ?? null} />)}
      {activeTab === "queue" && (
        <QueueTab
          stats={queue.isError ? null : queue.data ?? null}                       // unknown, never a successful zero
          error={queue.isError ? getErrorMessage(queue.error, "Queue service unavailable") : null}
          onRetry={() => void queue.refetch()}
        />
      )}
      {activeTab === "errors" &&
        (failed.isError ? (
          <Unavailable what="The failure list" error={failed.error} onRetry={() => void failed.refetch()} />
        ) : (
          <ErrorsTab failedJobs={failed.data ?? []} setFailedJobs={setFailedJobs} loading={failed.isLoading} />
        ))}
      {activeTab === "analytics" && <AnalyticsTab />}
      {activeTab === "features" && <FeatureFlags />}
      {activeTab === "audit" && <AuditLogs />}
      {activeTab === "settings" && <SettingsTab />}
    </div>
  );
}

"use client";
import React, { useEffect, useState } from "react";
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
import { BotTab } from "@/components/admin/bot-tab";
import { QueueTab } from "@/components/admin/queue-tab";
import { ErrorsTab, type FailedJob } from "@/components/admin/errors-tab";
import { AnalyticsTab } from "@/components/admin/analytics-tab";
import { SettingsTab } from "@/components/admin/settings-tab";
import { TableSkeleton } from "@/components/admin/ui/skeleton";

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

interface QueueStats {
  pending: number;
  applying: number;
  failed: number;
  total_jobs: number;
  scheduled_tasks: { id: string; name: string; next_run: string | null }[];
  scheduler_running: boolean;
  celery_workers: { name: string; status: string; concurrency: number; active_tasks: number; reserved_tasks: number }[];
  celery_error?: string | null;
}

interface SystemHealth {
  overall: string;
  checked_at: string;
  components: { name: string; status: string; latency_ms: number | null; detail: string }[];
}

interface AnalyticsData {
  applications_by_day: { date: string; count: number }[];
  revenue_by_day: { date: string; amount: number }[];
  users_by_day: { date: string; count: number }[];
  mrr: number;
  arr: number;
  conversion_rate: number;
  churn_rate: number;
  total_revenue: number;
  paying_users: number;
}

export function AdminConsole({ tab: activeTab }: { tab: Tab }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  // Operational states
  const [stats, setStats] = useState<Stats | null>(null);
  const [botStats, setBotStats] = useState<BotStats | null>(null);
  const [queueStats, setQueueStats] = useState<QueueStats | null>(null);
  const [queueError, setQueueError] = useState<string | null>(null);
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [failedJobs, setFailedJobs] = useState<FailedJob[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [recentApplications, setRecentApplications] = useState<ApplicationItem[]>([]);

  useEffect(() => {
    if (!user || !user.is_superuser) return;
    loadTabData(activeTab);
  }, [user, activeTab]);

  // Safety timeout
  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 10000);
    return () => clearTimeout(timeout);
  }, [activeTab]);

  const loadTabData = async (tab: Tab) => {
    setLoading(true);
    try {
      switch (tab) {
        case "dashboard": {
          const [statsRes, healthRes, botRes, queueRes, failedRes, analyticsRes, auditRes, appsRes] =
            await Promise.all([
              api.get("/admin/stats").catch(() => ({ data: null })),
              api.get("/admin/health/details").catch(() => ({ data: null })),
              api.get("/admin/automation/status").catch(() => ({ data: null })),
              api.get("/admin/queue/status").catch(() => ({ data: null })),
              api.get("/admin/queue/failed").catch(() => ({ data: { failed_jobs: [] } })),
              api.get("/admin/analytics").catch(() => ({ data: null })),
              api.get("/admin/audit-logs", { params: { page: 1, page_size: 10 } }).catch(() => ({ data: { items: [] } })),
              api.get("/admin/applications", { params: { page: 1, page_size: 10 } }).catch(() => ({ data: { items: [] } })),
            ]);

          if (statsRes.data) setStats(statsRes.data);
          if (healthRes.data) setSystemHealth(healthRes.data);
          if (botRes.data) setBotStats(botRes.data);
          if (queueRes.data) setQueueStats(queueRes.data);
          setFailedJobs(failedRes.data?.failed_jobs || []);
          if (analyticsRes.data) setAnalyticsData(analyticsRes.data);
          if (auditRes.data?.items) setAuditLogs(auditRes.data.items);
          if (appsRes.data?.items) setRecentApplications(appsRes.data.items);
          break;
        }
        case "errors": {
          const failedRes = await api.get("/admin/queue/failed").catch(() => ({ data: { failed_jobs: [] } }));
          setFailedJobs(failedRes.data?.failed_jobs || []);
          break;
        }
        case "bot": {
          const botRes = await api.get("/admin/automation/status").catch(() => ({ data: null }));
          if (botRes.data) setBotStats(botRes.data);
          break;
        }
        case "queue": {
          try {
            const queueRes = await api.get("/admin/queue/status");
            setQueueStats(queueRes.data);
            setQueueError(null);
          } catch (e) {
            setQueueStats(null);                       // unknown, never a successful zero
            setQueueError(getErrorMessage(e, "Queue service unavailable"));
          }
          break;
        }
        case "analytics": {
          const analyticsRes = await api.get("/admin/analytics").catch(() => ({ data: null }));
          if (analyticsRes.data) setAnalyticsData(analyticsRes.data);
          break;
        }
        case "settings": {
          const healthRes = await api.get("/admin/health/details").catch(() => ({ data: null }));
          if (healthRes.data) setSystemHealth(healthRes.data);
          break;
        }
        default:
          break;
      }
    } catch (err) {
      console.error("Failed to load tab data:", err);
      toast.error(getErrorMessage(err, `Failed to load ${tab}`));
    } finally {
      setLoading(false);
    }
  };

  const runSystemAction = async (action: string, reason?: string) => {
    setLoading(true);
    const pendingToast = action === "restart-worker" ? toast.loading("Restarting Celery worker cluster (up to 25s)…") : undefined;
    try {
      const { data } = await api.post(`/admin/system/${action}`, { reason });
      if (data.success) {
        toast.success(data.message || `${action} completed`, { id: pendingToast });
      } else {
        toast.error(data.error || `${action} did not complete`, { id: pendingToast });
      }
      loadTabData(activeTab);
    } catch (err) {
      toast.error(getErrorMessage(err, "Action failed"), { id: pendingToast });
    } finally {
      setLoading(false);
    }
  };

  if (!user?.is_superuser) {
    return (
      <div className="flex items-center justify-center min-h-[360px]">
        <div className="text-center">
          <Shield className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <h2 className="text-[16px] font-semibold text-white tracking-[-0.01em]">Access Denied</h2>
          <p className="text-[13px] text-zinc-500 mt-1">You must be an authorized administrator to view this console.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {loading && activeTab === "dashboard" && !stats ? (
        <TableSkeleton rows={6} />
      ) : (
        <>
          {activeTab === "dashboard" && (
            <DashboardTab
              stats={stats}
              botStats={botStats}
              queueStats={queueStats}
              healthDetails={systemHealth}
              analyticsData={analyticsData}
              failedJobs={failedJobs}
              auditLogs={auditLogs}
              recentApplications={recentApplications}
              onAction={runSystemAction}
              loading={loading}
            />
          )}
          {activeTab === "ai-metrics" && <LLMObservability />}
          {activeTab === "users" && <UsersList />}
          {activeTab === "subscriptions" && <SubscriptionsList />}
          {activeTab === "payments" && <PaymentsList />}
          {activeTab === "applications" && <ApplicationsList />}
          {activeTab === "jobs" && <JobsList />}
          {activeTab === "bot" && <BotTab stats={botStats} />}
          {activeTab === "queue" && <QueueTab stats={queueStats} error={queueError} onRetry={() => void loadTabData("queue")} />}
          {activeTab === "errors" && (
            <ErrorsTab failedJobs={failedJobs} setFailedJobs={setFailedJobs} loading={loading} />
          )}
          {activeTab === "analytics" && <AnalyticsTab />}
          {activeTab === "features" && <FeatureFlags />}
          {activeTab === "audit" && <AuditLogs />}
          {activeTab === "settings" && <SettingsTab />}
        </>
      )}
    </div>
  );
}

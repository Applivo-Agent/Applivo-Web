"use client";
import React, { useState } from "react";
import Link from "next/link";
import {
  Activity, AlertCircle, Briefcase, RotateCcw,
  ArrowRight, ExternalLink, ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardHeader } from "./ui/card";
import { ChartPanel, KIT, TimeArea, TimeBars, stat } from "./ui/chart-kit";
import { KpiStrip, type KpiItem } from "./ui/kpi-strip";
import { AttentionStrip, type AttentionItem } from "./ui/attention-strip";
import { PageHeader } from "./ui/page-header";
import { StatusChip } from "./ui/status-chip";
import { ConfirmDialog } from "./ui/confirm-dialog";
import { formatInr } from "./ui/chart-theme";
import type { CompanionTelemetry } from "@/lib/queue-state";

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
  success_rate_basis?: { submitted: number; failed: number; formula?: string; window?: string };
  submitted_total?: number;
  failed: number;
  queue_size: number;
  stale_queued_applications?: number;
  stale_warning?: string | null;
  status: string;
}

interface AnalyticsData {
  applications_by_day: { date: string; count: number }[];
  submitted_by_day?: { date: string; count: number }[];
  revenue_by_day: { date: string; amount: number }[];
  users_by_day: { date: string; count: number }[];
}

export interface ApplicationItem {
  id?: string;
  job_title?: string;
  company?: string;
  user_email?: string;
  status?: string;
  created_at?: string;
}

export interface FailedJobItem {
  id?: string;
  job_title?: string;
  company?: string;
  error?: string;
  updated_at?: string;
}

export interface AuditLogItem {
  id?: string;
  action?: string;
  timestamp?: string;
  user_email?: string;
  details?: { reason?: string; [key: string]: unknown };
}

interface HealthComponentExtra { worker_count?: number; active_tasks?: number; queue_depth?: number; stale_items?: number; heartbeat_age_seconds?: number | null }

interface DashboardTabProps {
  stats: Stats | null;
  botStats: BotStats | null;
  healthDetails: { components: { name: string; status: string; latency_ms: number | null; detail: string }[] } | null;
  analyticsData: AnalyticsData | null;
  companionTelemetry?: CompanionTelemetry | null;
  failedJobs: FailedJobItem[];
  auditLogs: AuditLogItem[];
  recentApplications: ApplicationItem[];
  /** Which panels are still waiting for their first answer, so they say "loading" instead of "nothing here". */
  pending?: { health?: boolean; analytics?: boolean; applications?: boolean; activity?: boolean };
  onAction: (action: string, reason?: string) => Promise<void>;
  loading: boolean;
}

function timeAgo(dateStr: string | null | undefined): string {
  if (!dateStr) return "recently";
  const sec = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (sec < 60) return "just now";
  if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}h ago`;
  return `${Math.floor(sec / 86400)}d ago`;
}

export function DashboardTab({
  stats,
  botStats,
  healthDetails,
  analyticsData,
  companionTelemetry = null,
  failedJobs,
  auditLogs,
  recentApplications,
  pending = {},
  onAction,
  loading,
}: DashboardTabProps) {
  // Action dialog state
  const [activeDialog, setActiveDialog] = useState<{
    action: string;
    title: string;
    description: string;
    requireReason: boolean;
    confirmationWord?: string;
    destructive?: boolean;
  } | null>(null);

  // System controls triggers
  const triggerScraper = () => {
    setActiveDialog({
      action: "run-scraper",
      title: "Run Scraper Now",
      description: "Collects Internshala jobs for the roles your active users want, and gives them the new ones. Roles collected in the last 3 hours are not collected again. It can take a minute or two.",
      requireReason: false,
    });
  };

  const triggerClearQueue = () => {
    setActiveDialog({
      action: "clear-queue",
      title: "Purge Waiting Background Queue",
      description: "This discards every pending job in the Celery queue. This action CANNOT be undone.",
      requireReason: true,
      confirmationWord: "PURGE",
      destructive: true,
    });
  };

  const triggerRestartWorker = () => {
    setActiveDialog({
      action: "restart-worker",
      title: "Restart Celery Worker Cluster",
      description: "Instruct worker daemons to shut down gracefully and reconnect. An audited reason is required.",
      requireReason: true,
      destructive: false,
    });
  };

  // Build KPI items (Metric style)
  const spark = (arr?: { count?: number; amount?: number }[]) => {
    if (!arr || arr.length < 2) return undefined;
    return arr.map((x) => Number(x.amount ?? x.count ?? 0));
  };

  const kpiItems: KpiItem[] = [
    {
      id: "users",
      label: "Total Users",
      value: stats ? stats.total_users.toLocaleString() : "—",
      subtext: "All registered accounts",
      sparkline: spark(analyticsData?.users_by_day),
    },
    {
      id: "trial-users",
      label: "Trial Users",
      value: stats ? (stats.trial_users ?? 0).toLocaleString() : "—",
      subtext: "Currently active trial accounts",
    },
    {
      id: "paid-users",
      label: "Paid Users",
      value: stats ? (stats.paid_users ?? 0).toLocaleString() : "—",
      subtext: "Active paid subscribers",
    },
    {
      id: "revenue-month",
      label: "Revenue This Month",
      value: stats ? formatInr(stats.revenue_this_month) : "—",
      subtext: "Net of refunds",
      tone: "good",
      sparkline: spark(analyticsData?.revenue_by_day),
    },
    {
      id: "submitted-today",
      label: "Submitted",
      value: botStats ? `${botStats.applications_today} today` : "—",
      subtext: botStats?.submitted_total != null ? `${botStats.submitted_total} all-time (${botStats.success_rate ?? "—"}% rate)` : undefined,
      sparkline: spark(analyticsData?.submitted_by_day ?? analyticsData?.applications_by_day),
    },
    {
      id: "failed-apps",
      label: "Failed Applications",
      value: botStats ? botStats.failed.toLocaleString() : "—",
      subtext: botStats?.queue_size ? `All time · ${botStats.queue_size} in queue (${botStats.stale_queued_applications ?? 0} stale >24h)` : "All time",
      tone: botStats && botStats.failed > 0 ? "warn" : undefined,
    },
  ];

  // Health pills come from the live probes (/admin/health/details): real status and measured latency, never constants.
  const PILLS: [string, string][] = [
    ["PostgreSQL", "Database"],
    ["Redis", "Redis"],
    ["Celery workers", "Workers"],
    ["Celery Beat scheduler", "Beat"],
    ["Application queue", "Queue"],
    ["AI router", "AI Router"],
    ["Razorpay", "Razorpay"],
  ];
  const healthPills = PILLS.map(([key, label]) => {
    const c = healthDetails?.components.find((x) => x.name === key);
    const status = !c ? "unknown" : c.status === "healthy" ? "healthy" : c.status === "down" ? "down" : c.status === "degraded" ? "degraded" : "unknown";

    let badgeText = "—";
    if (!c) {
      badgeText = pending.health ? "…" : "unprobed";
    } else if (key === "Celery workers") {
      const wc = (c as HealthComponentExtra).worker_count;
      const act = (c as HealthComponentExtra).active_tasks ?? 0;
      badgeText = wc ? (act > 0 ? `${act} busy` : `${wc} idle`) : c.status === "healthy" ? "online" : "offline";
    } else if (key === "Celery Beat scheduler") {
      const age = (c as HealthComponentExtra).heartbeat_age_seconds;
      badgeText = c.status === "healthy" ? (age != null ? `beat ${Math.round(age)}s` : "running") : c.status === "unknown" ? "unknown" : "stopped";
    } else if (key === "Application queue") {
      const qd = (c as HealthComponentExtra).queue_depth ?? 0;
      const stale = (c as HealthComponentExtra).stale_items ?? 0;
      badgeText = stale > 0 ? `${stale} stale` : qd > 0 ? `${qd} queued` : "empty";
    } else if (key === "AI router") {
      badgeText = c.status === "healthy" ? "ready" : c.status === "down" ? "offline" : "standby";
    } else if (key === "Razorpay") {
      badgeText = c.status === "healthy" ? "ready" : c.status === "not_configured" ? "not set" : c.status === "down" ? "offline" : c.status;
    } else if (c.latency_ms != null) {
      badgeText = `${c.latency_ms}ms`;
    } else {
      badgeText = c.status;
    }

    return { name: label, status, badgeText, detail: c?.detail ?? "Health data unavailable" };
  });

  // Revenue chart data formatting
  const revenueChartData = (analyticsData?.revenue_by_day || []).map((d) => ({
    date: d.date.slice(5), // "MM-DD"
    revenue: Math.round(d.amount), // /admin/analytics already returns rupees
  }));

  // Applications bar chart data formatting (bot-submitted applications)
  const applicationsChartData = (analyticsData?.submitted_by_day || analyticsData?.applications_by_day || []).slice(-7).map((d) => ({
    date: d.date.slice(5),
    count: d.count,
  }));

  const attention: AttentionItem[] = [];
  if ((stats?.duplicate_active_subscriptions ?? 0) > 0) {
    attention.push({ id: "dupes", tag: "Billing", severity: "warning", title: `${stats!.duplicate_active_subscriptions} duplicate active subscriptions`,
      detail: "Overlapping active billing mandates may double-charge users.", action: { label: "Review duplicates", href: "/admin/subscriptions/duplicates" } });
  }
  if ((botStats?.stale_queued_applications ?? 0) > 0) {
    attention.push({
      id: "stale-queue",
      tag: "Extension Queue",
      severity: "warning",
      title: `${botStats!.stale_queued_applications} Chrome extension applications queued > 24h`,
      detail: companionTelemetry
        ? `${companionTelemetry.queue.older_than_30d} older than 30d · ${companionTelemetry.connectivity.connected_users} companion user(s) currently connected.`
        : "Queued applications await user Chrome extension runs (Celery does not submit them).",
      action: { label: "Inspect queue", href: "/admin/queue" }
    });
  }
  (healthDetails?.components ?? []).filter((c) => c.status === "down" || (c.status === "degraded" && !c.name.includes("queue"))).forEach((c) =>
    attention.push({ id: `h-${c.name}`, tag: "Infra", severity: c.status === "down" ? "critical" : "warning", title: `${c.name} is ${c.status}`, detail: c.detail || "Health probe reported a problem.", action: { label: "Open system health", href: "/admin/health" } }));
  if ((botStats?.failed ?? 0) > 0) {
    attention.push({ id: "failed", tag: "Bot", severity: "warning", title: `${botStats!.failed.toLocaleString()} failed applications (all-time)`,
      detail: botStats!.success_rate != null ? `All-time submission success rate is ${botStats!.success_rate}% (${botStats!.success_rate_basis?.submitted ?? 1} submitted / ${botStats!.failed} failed). Queued work excluded.` : "Failed submissions need review or retry.", action: { label: "View errors", href: "/admin/errors" } });
  }

  const revTotal = revenueChartData.reduce((a, x) => a + x.revenue, 0);
  const appTotal = applicationsChartData.reduce((a, x) => a + x.count, 0);
  const revStat = stat(revenueChartData.map((x) => x.revenue));
  const appStat = stat(applicationsChartData.map((x) => x.count));

  return (
    <div className="space-y-3 animate-in fade-in duration-150">
      <PageHeader
        title="Overview"
        description={
          stats ? (
            <span>
              {stats.total_users.toLocaleString()} {stats.total_users === 1 ? "user" : "users"} · {(stats.trial_users ?? 0).toLocaleString()} trial · {(stats.paid_users ?? 0).toLocaleString()} paid
              {botStats ? <> · <span className={botStats.failed > 0 ? "text-amber-400" : "text-emerald-400"}>{botStats.failed.toLocaleString()} failed applications</span></> : null}
              {(stats.duplicate_active_subscriptions ?? 0) > 0 ? <> · <span className="text-amber-400">{stats.duplicate_active_subscriptions} duplicate subscriptions</span></> : null}
            </span>
          ) : undefined
        }
        className="mb-0"
      />
      <KpiStrip items={kpiItems} />

      <AttentionStrip items={attention} />

      {/* 3. Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <ChartPanel title="Revenue" subtitle="Confirmed payments net of refunds, last 7 days, INR"
          valueLabel="Confirmed revenue"
          value={`₹${revTotal.toLocaleString("en-IN")}`}
          stats={[{ label: "Avg / day", value: `₹${Math.round(revStat.avg).toLocaleString("en-IN")}` }, { label: "Best day", value: `₹${Math.round(revStat.peak).toLocaleString("en-IN")}` }]}
          right={<Link href="/admin/analytics" className="text-[11px] text-[var(--app-text-dim)] hover:text-white inline-flex items-center gap-1">Analytics <ChevronRight className="h-3 w-3" /></Link>}
          loading={pending.analytics} empty={revenueChartData.length === 0 || revTotal === 0} emptyText="No confirmed payments in the last 7 days">
          <TimeArea data={revenueChartData.map((x) => ({ bucket: x.date, revenue: x.revenue })) as never} peak xFmt={(v) => v} labelFmt={(v) => v} yFmt={(n) => `₹${n.toLocaleString("en-IN")}`} yWidth={52}
            valueFmt={(v) => `₹${v.toLocaleString("en-IN")}`} series={[{ key: "revenue", name: "Revenue", color: KIT.good }]} />
        </ChartPanel>
        <ChartPanel title="Applications" subtitle="Submitted by the bot, last 7 days"
          valueLabel="Bot submissions"
          value={appTotal.toLocaleString()}
          stats={[{ label: "Avg / day", value: appStat.avg.toFixed(1) }, { label: "Best day", value: appStat.peak.toLocaleString() }]}
          right={<Link href="/admin/applications" className="text-[11px] text-[var(--app-text-dim)] hover:text-white inline-flex items-center gap-1">View all <ChevronRight className="h-3 w-3" /></Link>}
          loading={pending.analytics} empty={applicationsChartData.length === 0 || appTotal === 0} emptyText="No applications in the last 7 days">
          <TimeBars data={applicationsChartData.map((x) => ({ bucket: x.date, count: x.count })) as never} xFmt={(v) => v} labelFmt={(v) => v} yFmt={(n) => n.toLocaleString()} valueFmt={(v) => v.toLocaleString()}
            series={[{ key: "count", name: "Applications", color: KIT.info }]} />
        </ChartPanel>
      </div>

      {/* 4. Health Strip */}
      <Card>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2.5">
          <div>
            <h3 className="text-[13px] font-semibold text-white">Infrastructure Health Probes</h3>
            <p className="text-[11px] text-zinc-400">Live operational latency and component readiness</p>
          </div>
          <Link
            href="/admin/health"
            className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1"
          >
            <span>Detailed probes</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2 sm:gap-2.5">
          {healthPills.map((p) => {
            const isOk = p.status === "healthy";
            const isDown = p.status === "down";
            const isDegraded = p.status === "degraded";
            return (
              <div
                key={p.name}
                className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full shrink-0",
                      isOk ? "bg-emerald-400" : isDown ? "bg-rose-400 animate-pulse" : isDegraded ? "bg-amber-400" : "bg-zinc-500"
                    )}
                  />
                  <span className="text-[12px] font-medium text-zinc-200 truncate">{p.name}</span>
                </div>
                <span className="text-[11px] tabular-nums text-zinc-400 shrink-0 ml-1.5" title={p.detail}>{p.badgeText}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 5. Two-column: Recent Activity Table (Left) + Live Activity Rail (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Left: Recent Activity Table */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Recent Applications"
            description="Latest automated candidate submissions processed by the bot"
            action={
              <Link
                href="/admin/applications"
                className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            }
          />

          <div className="overflow-x-auto mt-1">
            <table className="w-full text-left border-collapse text-[12px]">
              <thead>
                <tr className="h-8 border-b border-white/[0.08] text-[11px] font-medium text-zinc-400">
                  <th className="py-2 px-3 first:pl-0">Job title / Company</th>
                  <th className="py-2 px-3">Applicant email</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3 last:pr-0 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {recentApplications.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-5 text-center text-zinc-500 text-[12px]">
                      {pending.applications ? "Loading…" : "No recent applications logged"}
                    </td>
                  </tr>
                ) : (
                  recentApplications.slice(0, 7).map((app: ApplicationItem) => (
                    <tr key={app.id} className="h-9 hover:bg-white/[0.02] transition-colors">
                      <td className="py-2 px-3 first:pl-0">
                        <div className="font-medium text-white truncate max-w-[220px]">
                          {app.job_title || "Application Submission"}
                        </div>
                        <div className="text-[11px] text-zinc-500 truncate">{app.company || "Direct company"}</div>
                      </td>
                      <td className="py-2 px-3 text-zinc-300 text-[12px] truncate max-w-[200px]">
                        {app.user_email || "—"}
                      </td>
                      <td className="py-2 px-3">
                        <StatusChip
                          status={
                            ["applied", "viewed", "shortlisted", "interview_scheduled", "interview_completed", "offer_received", "offer_accepted"].includes((app.status || "").toLowerCase())
                              ? "succeeded"
                              : ["failed", "rejected"].includes((app.status || "").toLowerCase())
                              ? "failed"
                              : ["applying", "queued", "pending_approval"].includes((app.status || "").toLowerCase())
                              ? "running"
                              : "neutral"
                          }
                          label={app.status}
                        />
                      </td>
                      <td className="py-2 px-3 last:pr-0 text-right text-[11px] text-zinc-500 tabular-nums">
                        {timeAgo(app.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right: Live Activity Rail */}
        <Card>
          <CardHeader
            title="Activity Rail"
            description="Live feed of audit events and operational changes"
            action={
              <Link
                href="/admin/audit"
                className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1"
              >
                <span>Audit</span>
                <ChevronRight className="h-3 w-3" />
              </Link>
            }
          />

          <div className="mt-2 space-y-2">
            {auditLogs.length === 0 && failedJobs.length === 0 ? (
              <div className="py-8 text-center text-zinc-500 text-[11px]">
                {pending.activity ? "Loading…" : "No recent activity recorded"}
              </div>
            ) : (
              <>
                {/* Critical failed jobs callout if any */}
                {failedJobs.slice(0, 2).map((job: FailedJobItem) => (
                  <div
                    key={`failed-${job.id}`}
                    className="p-2 rounded-lg bg-rose-500/[0.06] border border-rose-500/20 text-[11px]"
                  >
                    <div className="flex items-center justify-between text-rose-300 font-medium">
                      <span className="flex items-center gap-1.5">
                        <AlertCircle className="h-3.5 w-3.5" />
                        <span>Job Failure</span>
                      </span>
                      <span className="text-[11px] tabular-nums text-rose-400">
                        {timeAgo(job.updated_at)}
                      </span>
                    </div>
                    <div className="text-zinc-300 font-medium mt-1 truncate">
                      {job.job_title} @ {job.company}
                    </div>
                    <div className="text-zinc-500 text-[11px] truncate mt-0.5">
                      {job.error || "Execution terminated prematurely"}
                    </div>
                  </div>
                ))}

                {/* Audit trail events */}
                {auditLogs.slice(0, failedJobs.length ? 4 : 6).map((log: AuditLogItem) => (
                  <div
                    key={log.id}
                    className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.04] text-[11px] space-y-0.5 hover:bg-white/[0.04] transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-zinc-200 capitalize truncate">
                        {log.action?.replace(/[_-]/g, " ") || "Admin Action"}
                      </span>
                      <span className="text-[11px] tabular-nums text-zinc-500 shrink-0 ml-1">
                        {timeAgo(log.timestamp)}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">
                      {log.user_email || "System Operator"}
                    </div>
                    {log.details?.reason && (
                      <div className="text-[11px] text-zinc-500 italic truncate">
                        &ldquo;{String(log.details.reason)}&rdquo;
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        </Card>
      </div>

      {/* 6. Manual Controls with Confirm Dialog */}
      <Card>
        <CardHeader
          title="Manual Operations"
          description="Audited administrative actions. All triggers require authorization and an audit reason."
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-1.5">
          <button
            onClick={triggerScraper}
            disabled={loading}
            className="flex items-center gap-2.5 p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/10 transition-all text-left group"
          >
            <div className="p-1.5 rounded-md bg-white/[0.04] border border-[var(--app-border-strong)] text-zinc-300">
              <Briefcase className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-medium text-white truncate">Run Job Scraper</div>
              <div className="text-[11px] text-zinc-500 truncate">Initiate discovery cycle</div>
            </div>
          </button>

          <button
            onClick={triggerClearQueue}
            disabled={loading}
            className="flex items-center gap-2.5 p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06] hover:bg-rose-500/[0.06] hover:border-rose-500/20 transition-all text-left group"
          >
            <div className="p-1.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-400 group-hover:text-rose-300">
              <RotateCcw className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-medium text-white truncate">Clear Queue</div>
              <div className="text-[11px] text-zinc-500 truncate">Purge waiting background jobs</div>
            </div>
          </button>

          <button
            onClick={triggerRestartWorker}
            disabled={loading}
            className="flex items-center gap-2.5 p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/10 transition-all text-left group"
          >
            <div className="p-1.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 group-hover:text-amber-300">
              <Activity className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-medium text-white truncate">Restart Workers</div>
              <div className="text-[11px] text-zinc-500 truncate">Bounce Celery processes</div>
            </div>
          </button>
        </div>
      </Card>

      {/* Confirm Dialog for Administrative Actions */}
      {activeDialog && (
        <ConfirmDialog
          open={!!activeDialog}
          onClose={() => setActiveDialog(null)}
          title={activeDialog.title}
          description={activeDialog.description}
          requireReason={activeDialog.requireReason}
          confirmationWord={activeDialog.confirmationWord}
          destructive={activeDialog.destructive}
          onConfirm={async (reason) => {
            await onAction(activeDialog.action, reason);
          }}
        />
      )}
    </div>
  );
}

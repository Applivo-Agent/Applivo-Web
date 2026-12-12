"use client";

import { useMemo, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { analyticsApi } from "@/lib/api";
import {
  Download,
  Loader2,
  Send,
  Bookmark,
  Activity,
  Percent,
  CheckCircle2,
  Clock,
  Briefcase,
  Building2,
  Globe,
  Laptop, BarChart3 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useThemePreference } from "@/lib/theme-client";
import { cn } from "@/lib/utils";
import { PageIntroHeading } from "@/components/page-intro";
import { FunnelChart } from "@/components/analytics/funnel-chart";

type DateRange = 7 | 30 | 90;
/* eslint-disable @typescript-eslint/no-explicit-any */

const MIN_BASELINE = 5;

function changeText(curr: number, prev: number, days: number): { text: string; positive?: boolean } | null {
  if (prev >= MIN_BASELINE) {
    const pct = Math.round(((curr - prev) / prev) * 100);
    return {
      text: `${pct >= 0 ? "+" : ""}${pct}% vs previous ${days}d`,
      positive: pct >= 0,
    };
  }
  if (prev > 0) {
    return { text: `${prev} in previous ${days}d` };
  }
  return null; // Omit comparison when no baseline exists
}

function RankedList({
  rows,
  emptyMessage,
}: {
  rows: { name: string; count: number; percentage?: number }[];
  emptyMessage: string;
}) {
  if (!rows.length) {
    return <p className="text-[13px] text-[var(--app-label)] py-4">{emptyMessage}</p>;
  }
  const max = Math.max(...rows.map((r) => r.count), 1);
  return (
    <ol className="space-y-3">
      {rows.slice(0, 5).map((r, i) => (
        <li key={r.name + i} className="text-[13px]">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-4 text-[12px] font-mono text-[var(--app-label)] tabular-nums shrink-0">
                {i + 1}
              </span>
              <span className="truncate text-[var(--app-text)] font-medium" title={r.name}>
                {r.name || "Unknown"}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0 tabular-nums">
              <span className="text-[13px] font-semibold text-[var(--app-text)]">{r.count}</span>
              {r.percentage !== undefined && (
                <span className="text-[11px] text-[var(--app-label)]">
                  ({r.percentage}%)
                </span>
              )}
            </div>
          </div>
          <div className="h-1 rounded-full bg-[var(--app-nested)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--app-text)] opacity-60 transition-all duration-300"
              style={{ width: `${Math.max((r.count / max) * 100, 2)}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function AnalyticsPage() {
  const [days, setDays] = useState<DateRange>(30);
  const [isExporting, setIsExporting] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [savedJobsCount, setSavedJobsCount] = useState<number>(0);

  // Load user info for user-scoped saved jobs
  useEffect(() => {
    try {
      const u = localStorage.getItem("applivo_user");
      if (u) {
        const parsed = JSON.parse(u);
        setUser(parsed);
        const savedKey = `applivo_saved_jobs_${parsed?.id || "guest"}`;
        const stored = localStorage.getItem(savedKey);
        if (stored) {
          const map = JSON.parse(stored);
          setSavedJobsCount(Object.keys(map).length);
        }
      }
    } catch {}
  }, []);

  const { data: perf, isLoading, isError, refetch } = useQuery({
    queryKey: ["analytics-performance", days],
    queryFn: () => analyticsApi.performance(days).then((r) => r.data),
    staleTime: 60 * 1000,
  });

  const handleExportCsv = async () => {
    try {
      setIsExporting(true);
      const blob = await analyticsApi.downloadCsv(days);
      const url = window.URL.createObjectURL(new Blob([blob], { type: "text/csv" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `applivo_analytics_${days}d.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Exported ${days}-day analytics CSV`);
    } catch {
      toast.error("Failed to export analytics CSV");
    } finally {
      setIsExporting(false);
    }
  };

  const kpi = perf?.kpi ?? {
    total_applications: 0,
    total_applications_prev: 0,
    employer_responses: 0,
    employer_responses_prev: 0,
    interviews: 0,
    interviews_prev: 0,
    offers: 0,
    offers_prev: 0,
    active_applications: 0,
    success_rate: 0.0,
    avg_match_score: null,
  };

  const activity: any[] = useMemo(
    () => (Array.isArray(perf?.activity) ? perf.activity : []),
    [perf]
  );
  const stages: any[] = perf?.funnel?.stages ?? [];
  const breakdowns = perf?.breakdowns;
  const queue = perf?.queue;
  const responseTime = perf?.response_time;
  const totalAccountApps = perf?.total_account_applications ?? 0;

  const { resolved } = useThemePreference();
  const isDark = resolved !== "light";


  const queuedTotal = (queue?.queued ?? 0) + (queue?.pending_approval ?? 0);

  // ── 4 KPI Cards configuration ──────────────────────────────────────────────
  const appSubmittedChange = changeText(
    kpi.total_applications,
    kpi.total_applications_prev,
    days
  );

  // Active applications count
  const activeAppsCount =
    kpi.active_applications ??
    (queue?.queued ?? 0) + (queue?.pending_approval ?? 0) + kpi.total_applications;

  // Success rate / Profile Match calculation
  const hasSubmissions = kpi.total_applications > 0;
  const calculatedSuccessRate =
    kpi.success_rate !== undefined
      ? kpi.success_rate
      : hasSubmissions
      ? Math.round(((kpi.interviews + kpi.offers) / kpi.total_applications) * 100 * 10) / 10
      : 0.0;

  return (
    <div className="dash-page relative w-full min-w-0 space-y-6">
      {/* ── Header & Date Range Controls ────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageIntroHeading icon={BarChart3} title="Analytics" description="Understand your job search activity and application progress." />

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          {/* Date Range Selector */}
          <div
            role="group"
            aria-label="Date range"
            className="flex items-center rounded-md border border-[var(--app-border)] bg-[var(--app-card)] p-0.5"
          >
            {([7, 30, 90] as DateRange[]).map((d) => {
              const isSelected = days === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays(d)}
                  aria-pressed={isSelected}
                  className={cn(
                    "px-3 h-7 text-[12px] font-medium rounded transition-colors",
                    isSelected
                      ? "bg-[var(--app-hover)] text-[var(--app-text)] shadow-xs"
                      : "text-[var(--app-label)] hover:text-[var(--app-text)]"
                  )}
                >
                  {d} days
                </button>
              );
            })}
          </div>

          {/* Export CSV Button */}
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={isExporting}
            className="h-8 px-3 rounded-md text-[12px] font-medium border border-[var(--app-border)] bg-[var(--app-card)] text-[var(--app-text)] hover:bg-[var(--app-hover)] inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
            title="Export analytics to CSV"
          >
            {isExporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--app-label)]" />
            ) : (
              <Download className="w-3.5 h-3.5 text-[var(--app-label)]" />
            )}
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4" aria-busy="true">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[105px] rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] animate-pulse"
              />
            ))}
          </div>
          <div className="h-72 rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] animate-pulse" />
          <div className="h-60 rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] animate-pulse" />
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] p-12 text-center space-y-3">
          <p className="text-[14px] font-medium text-[var(--app-text)]">Failed to load analytics</p>
          <p className="text-[13px] text-[var(--app-text-dim)]">
            Could not fetch performance data for the selected period.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="h-8 px-4 rounded-md bg-[var(--app-text)] text-[var(--app-bg)] text-[12px] font-medium hover:opacity-90 transition-opacity"
          >
            Retry
          </button>
        </div>
      ) : totalAccountApps === 0 ? (
        <div className="rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] px-6 py-12 text-center space-y-3">
          <p className="text-[15px] font-semibold text-[var(--app-text)]">No applications tracked yet</p>
          <p className="text-[13px] text-[var(--app-text-dim)] max-w-md mx-auto">
            Conversion metrics, activity charts, and pipeline insights will populate automatically once you start exploring and applying to jobs.
          </p>
          <Link
            href="/jobs"
            className="inline-flex h-8 items-center px-4 rounded-md bg-[var(--app-text)] text-[var(--app-bg)] text-[12px] font-medium hover:opacity-90 transition-opacity"
          >
            Explore Jobs
          </Link>
        </div>
      ) : (
        <>
          {/* ── ROW 1: Four Independent KPI Cards ───────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1 — Applications Submitted */}
            <div className="p-4 rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[12px] font-medium text-[var(--app-label)]">
                  Applications Submitted
                </span>
                <Send className="w-3.5 h-3.5 text-[var(--app-label)]" />
              </div>
              <div className="text-[26px] font-semibold text-[var(--app-text)] tracking-tight tabular-nums leading-none mb-2">
                {kpi.total_applications}
              </div>
              <div className="text-[11px] text-[var(--app-text-dim)] truncate">
                {appSubmittedChange ? (
                  <span>{appSubmittedChange.text}</span>
                ) : (
                  <span>In the last {days} days</span>
                )}
              </div>
            </div>

            {/* Card 2 — Saved Jobs */}
            <div className="p-4 rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[12px] font-medium text-[var(--app-label)]">
                  Saved Jobs
                </span>
                <Bookmark className="w-3.5 h-3.5 text-[var(--app-label)]" />
              </div>
              <div className="text-[26px] font-semibold text-[var(--app-text)] tracking-tight tabular-nums leading-none mb-2">
                {savedJobsCount}
              </div>
              <div className="text-[11px] text-[var(--app-text-dim)] truncate">
                <span>Bookmarked for review</span>
              </div>
            </div>

            {/* Card 3 — Active Applications */}
            <div className="p-4 rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[12px] font-medium text-[var(--app-label)]">
                  Active Applications
                </span>
                <Activity className="w-3.5 h-3.5 text-[var(--app-label)]" />
              </div>
              <div className="text-[26px] font-semibold text-[var(--app-text)] tracking-tight tabular-nums leading-none mb-2">
                {activeAppsCount}
              </div>
              <div className="text-[11px] text-[var(--app-text-dim)] truncate">
                <span>
                  {queue?.queued ?? 0} queued · {kpi.total_applications} submitted
                </span>
              </div>
            </div>

            {/* Card 4 — Application Success Rate */}
            <div className="p-4 rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[12px] font-medium text-[var(--app-label)]">
                  Success Rate
                </span>
                <Percent className="w-3.5 h-3.5 text-[var(--app-label)]" />
              </div>
              <div className="text-[26px] font-semibold text-[var(--app-text)] tracking-tight tabular-nums leading-none mb-2">
                {calculatedSuccessRate}%
              </div>
              <div className="text-[11px] text-[var(--app-text-dim)] truncate">
                {kpi.avg_match_score ? (
                  <span>Avg. {kpi.avg_match_score}% profile match</span>
                ) : (
                  <span>Interviews & offers / submitted</span>
                )}
              </div>
            </div>
          </div>

          {/* ── ROW 3: Application Funnel ───────────────────────────────── */}
          <div className="rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-6">
              <div>
                <h2 className="text-[15px] font-semibold text-[var(--app-text)] tracking-tight">
                  Application Funnel
                </h2>
                <p className="text-[12px] text-[var(--app-text-dim)] mt-0.5">
                  Conversion across stages for applications dated in the last {days} days.
                </p>
              </div>
            </div>

            <FunnelChart activity={activity} stages={stages} isDark={isDark} />

            {queuedTotal > 0 && (
              <p className="mt-3.5 pt-3 border-t border-[var(--app-border)] text-[12px] text-[var(--app-text-dim)]">
                {queuedTotal} saved or queued application{queuedTotal === 1 ? "" : "s"} waiting for submission (not counted in funnel).{" "}
                <Link
                  href="/applications?status=queued"
                  className="text-[var(--app-text)] hover:underline font-medium"
                >
                  View queue
                </Link>
              </p>
            )}
          </div>

          {/* ── ROW 4: Targeted Roles and Top Companies ─────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Targeted Roles */}
            <div className="rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-[var(--app-border)]">
                <div>
                  <h2 className="text-[15px] font-semibold text-[var(--app-text)] tracking-tight">
                    Targeted Roles
                  </h2>
                  <p className="text-[12px] text-[var(--app-text-dim)] mt-0.5">
                    Most frequently applied-to job roles.
                  </p>
                </div>
                <Briefcase className="w-4 h-4 text-[var(--app-label)]" />
              </div>
              <RankedList
                rows={breakdowns?.roles ?? []}
                emptyMessage="No submitted applications recorded for this period."
              />
            </div>

            {/* Top Companies */}
            <div className="rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-[var(--app-border)]">
                <div>
                  <h2 className="text-[15px] font-semibold text-[var(--app-text)] tracking-tight">
                    Top Companies
                  </h2>
                  <p className="text-[12px] text-[var(--app-text-dim)] mt-0.5">
                    Companies with the most submitted applications.
                  </p>
                </div>
                <Building2 className="w-4 h-4 text-[var(--app-label)]" />
              </div>
              <RankedList
                rows={breakdowns?.companies ?? []}
                emptyMessage="No submitted applications recorded for this period."
              />
            </div>
          </div>

          {/* ── ROW 5: Sources, Work Mode and Response Insights ─────────── */}
          <div className="rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] p-5 shadow-xs">
            <h2 className="text-[15px] font-semibold text-[var(--app-text)] tracking-tight mb-4 pb-2 border-b border-[var(--app-border)]">
              Sources, Work Mode and Response Insights
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-[13px]">
              {/* Application Sources */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--app-label)] uppercase tracking-wider">
                  <Globe className="w-3.5 h-3.5" /> Sources
                </div>
                {breakdowns?.sources?.length ? (
                  <div className="space-y-1.5 pt-1">
                    {breakdowns.sources.map((s: any) => (
                      <div key={s.name} className="flex items-center justify-between text-[13px]">
                        <span className="text-[var(--app-text)] font-medium truncate">{s.name}</span>
                        <span className="text-[var(--app-text-dim)] font-mono tabular-nums">
                          {s.count} ({s.percentage}%)
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13px] text-[var(--app-label)]">No source data available</p>
                )}
              </div>

              {/* Work Mode */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--app-label)] uppercase tracking-wider">
                  <Laptop className="w-3.5 h-3.5" /> Work Mode
                </div>
                {breakdowns?.work_modes?.length ? (
                  <div className="space-y-1.5 pt-1">
                    {breakdowns.work_modes.map((w: any) => (
                      <div key={w.name} className="flex items-center justify-between text-[13px]">
                        <span className="text-[var(--app-text)] font-medium truncate">{w.name}</span>
                        <span className="text-[var(--app-text-dim)] font-mono tabular-nums">
                          {w.percentage}%
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13px] text-[var(--app-label)]">No work mode data available</p>
                )}
              </div>

              {/* Response Time */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--app-label)] uppercase tracking-wider">
                  <Clock className="w-3.5 h-3.5" /> Median Response Time
                </div>
                <div className="pt-1">
                  {responseTime?.median_days !== null &&
                  responseTime?.median_days !== undefined &&
                  responseTime?.total_responded > 0 ? (
                    <div>
                      <p className="text-[18px] font-semibold text-[var(--app-text)]">
                        {responseTime.median_days} days
                      </p>
                      <p className="text-[11px] text-[var(--app-text-dim)] mt-0.5">
                        Based on {responseTime.total_responded} response
                        {responseTime.total_responded === 1 ? "" : "s"} (all time)
                      </p>
                    </div>
                  ) : (
                    <p className="text-[13px] text-[var(--app-label)]">
                      No responses observed yet
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

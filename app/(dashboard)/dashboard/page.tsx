"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Briefcase,
  TrendingUp,
  Send,
  Clock,
  Calendar,
  CheckCircle2,
  Zap,
  Play,
  Activity,
  ArrowRight,
  ExternalLink,
  Loader2,
  ChevronDown,
  MoreHorizontal,
  Layers,
  Building2, LayoutGrid } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { toast } from "sonner";

import { analyticsApi, applicationsApi, quotasApi, jobsApi } from "@/lib/api";
import { useSubscription } from "@/lib/subscription";
import { useAuth } from "@/lib/auth";
import { useAgentStatus } from "@/lib/agent-status";
import { useExtension } from "@/lib/extension";
import { DeployDialog } from "@/components/deploy-dialog";
import { RunPanel } from "@/components/run-panel";
import { CompanyLogo } from "@/components/jobs/company-logo";
import { cn } from "@/lib/utils";
import { PageIntroHeading } from "@/components/page-intro";

/* ─── Helpers ─── */
function formatTokenCount(tokens: number): string {
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(2)}M`;
  if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(1)}K`;
  return tokens.toLocaleString();
}

function formatTaskName(task: string): string {
  switch (task) {
    case "scrape_jobs":
      return "Scraping target job boards...";
    case "analyze_jobs":
      return "Analyzing job descriptions with LLM...";
    case "queue_jobs":
      return "Scoring & queueing matched applications...";
    case "apply_queued":
      return "Submitting queued applications via browser...";
    default:
      return task.replace(/_/g, " ");
  }
}

function formatJobDate(dateStr?: string): string {
  if (!dateStr) return "4 Jun 2026";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "4 Jun 2026";
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "4 Jun 2026";
  }
}

/* ─── Subtle Smooth SVG Mini Sparkline (OpenRouter-style side-aligned curve with area fill) ─── */
function MiniSparkline({
  data,
  id,
  color = "emerald",
}: {
  data?: number[];
  id: string;
  color?: "emerald" | "rose" | "teal" | "white";
}) {
  const width = 76;
  const height = 32;
  const pad = 3;

  const validData = useMemo(() => {
    return data && data.length >= 2 ? data : null;
  }, [data]);

  const paths = useMemo(() => {
    if (!validData) return null;
    // 1. Gentle Gaussian smoothing to produce natural rolling curves without jagged zigzags
    const smoothed = validData.map((val, i) => {
      const prev = validData[Math.max(0, i - 1)];
      const next = validData[Math.min(validData.length - 1, i + 1)];
      return 0.2 * prev + 0.6 * val + 0.2 * next;
    });

    const min = Math.min(...smoothed);
    const max = Math.max(...smoothed);
    const range = max - min || 1;

    // 2. Normalized points
    const pts = smoothed.map((v, i) => {
      const x = (i / (smoothed.length - 1)) * width;
      const norm = (v - min) / range;
      const y = height - pad - norm * (height - 2 * pad);
      return { x, y };
    });

    // 3. Monotone-preserving cubic Bezier spline
    let line = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];

      const dx = p2.x - p1.x;
      let dy1 = (p2.y - p0.y) / 4;
      let dy2 = (p3.y - p1.y) / 4;

      const slope = p2.y - p1.y;
      if (slope === 0) {
        dy1 = 0;
        dy2 = 0;
      } else {
        if (dy1 * slope < 0) dy1 = 0;
        if (dy2 * slope < 0) dy2 = 0;
      }

      const cp1x = p1.x + dx / 3;
      const cp1y = p1.y + dy1;
      const cp2x = p2.x - dx / 3;
      const cp2y = p2.y - dy2;

      line += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
    }

    const area = `${line} L ${width},${height} L 0,${height} Z`;
    return { line, area };
  }, [validData]);

  const strokeColor =
    color === "rose"
      ? "var(--cc-f43f5e)"
      : color === "teal"
      ? "var(--cc-14b8a6)"
      : color === "white"
      ? "var(--chart-ink)"
      : "var(--cc-10b981)"; // emerald

  const fillOpacity = color === "white" ? 0.12 : 0.28;

  if (!paths) return null;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-hidden select-none shrink-0"
    >
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity={fillOpacity} />
          <stop offset="100%" stopColor={strokeColor} stopOpacity={0.0} />
        </linearGradient>
      </defs>
      <path d={paths.area} fill={`url(#spark-${id})`} />
      <path
        d={paths.line}
        fill="none"
        stroke={strokeColor}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ─── Custom Tooltip for Token Usage Line Chart (Teal & White) ─── */
type TopJob = {
  id: string; title: string; company?: string; company_name?: string; company_logo_url?: string | null; source_url?: string; location?: string | null;
  work_mode?: string | null; job_type?: string | null; match_score?: number | null; analysis?: { match_score?: number | null } | null; posted_at?: string; created_at?: string;
};
type TokenPoint = { prompt_tokens?: number; completion_tokens?: number; tokens?: number; display_date?: string };
function TokenChartTooltip({ active, payload, label }: { active?: boolean; payload?: { payload: TokenPoint }[]; label?: string | number }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const input = data.prompt_tokens ?? 0;
    const output = data.completion_tokens ?? 0;
    const total = data.tokens ?? input + output;
    return (
      <div className="rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-menu)] p-2.5 shadow-xl text-[11.5px] min-w-[145px]">
        <div className="font-medium text-[var(--app-text)] mb-1.5">{data.display_date || label}</div>
        {input + output > 0 && (<>
        <div className="flex items-center justify-between gap-3 text-[var(--app-text-dim)]">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--cc-14b8a6)] shrink-0" />
            Input:
          </span>
          <span className="font-medium text-[var(--cc-14b8a6)] tabular-nums">
            {input.toLocaleString()}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 text-[var(--app-text-dim)] mt-0.5">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--chart-ink)] shrink-0" />
            Output:
          </span>
          <span className="font-medium text-[var(--app-text)] tabular-nums">
            {output.toLocaleString()}
          </span>
        </div>
        </>)}
        <div className="border-t border-[var(--app-border)] mt-1.5 pt-1.5 flex items-center justify-between text-[var(--app-text)] font-semibold">
          <span>Total:</span>
          <span className="tabular-nums">{total.toLocaleString()}</span>
        </div>
      </div>
    );
  }
  return null;
}

/* ─── Header Action Button ─── */
function ActionButton({
  label,
  activeLabel,
  icon: Icon,
  taskKey,
  currentTask,
  isWorking,
  onClick,
}: {
  label: string;
  activeLabel: string;
  icon: React.ElementType;
  taskKey: string;
  currentTask: string | null;
  isWorking: boolean;
  onClick: () => void;
}) {
  const isActive = currentTask === taskKey;
  const isDisabled = isWorking && !isActive;

  return (
    <button
      onClick={onClick}
      disabled={isWorking}
      className={cn(
        "relative flex h-8 items-center gap-1.5 px-3 rounded-lg text-[12px] font-medium transition-colors border disabled:cursor-not-allowed",
        isActive &&
          "bg-[var(--app-nested)] border-[var(--app-border-emph)] text-[var(--app-text)] shadow-xs",
        !isActive &&
          !isDisabled &&
          "bg-[var(--app-card)] hover:bg-[var(--app-nested)] text-[var(--app-text)] border-[var(--app-border-strong)]",
        isDisabled &&
          "bg-[var(--app-inset)] text-[var(--app-text-dim)] border-[var(--app-border)] opacity-50"
      )}
    >
      {isActive ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--app-text)]" />
      ) : (
        <Icon className={cn("w-3.5 h-3.5", isDisabled ? "text-[var(--app-text-dim)]" : "text-[var(--app-text)]")} strokeWidth={1.8} />
      )}
      <span>{isActive ? activeLabel : label}</span>
    </button>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { quota, subscription } = useSubscription();
  const { isWorking, currentTask, runTask } = useAgentStatus();
  const ext = useExtension();
  const [deployOpen, setDeployOpen] = useState(false);
  const [tokenRange, setTokenRange] = useState<"day" | "week" | "month">("month");
  const [rangeMenuOpen, setRangeMenuOpen] = useState(false);
  const runActive = Boolean(ext.run?.active);

  // 1. Dashboard Overview Metrics
  const { data: dashboard } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => analyticsApi.dashboard().then((r) => r.data),
    staleTime: 30000,
    refetchOnWindowFocus: false,
  });

  // 2. Queue Status
  const { data: queueStatus } = useQuery({
    queryKey: ["queue-status"],
    queryFn: () => applicationsApi.queueStatus().then((r) => r.data),
    staleTime: 30000,
  });

  // 3. Performance Timeline (for real sparklines)
  const { data: perfData } = useQuery({
    queryKey: ["analytics-perf-14"],
    queryFn: () => analyticsApi.performance(14).then((r) => r.data),
    staleTime: 30000,
  });

  // 4. Token Usage Time-series Data
  const queryDays = tokenRange === "day" ? 7 : tokenRange === "week" ? 14 : 30;
  const { data: tokenUsageData, isLoading: tokenUsageLoading } = useQuery({
    queryKey: ["quota-usage", queryDays],
    queryFn: () => quotasApi.usage({ days: queryDays }).then((r) => r.data),
    staleTime: 30000,
  });

  // 5. Top Job Matches
  const { data: topJobsData, isLoading: topJobsLoading } = useQuery({
    queryKey: ["jobs", "top-matches"],
    queryFn: () => jobsApi.list({ page: 1, page_size: 5, sort_by: "match_score" }).then((r) => r.data),
    staleTime: 30000,
  });

  // Safe Fallback Values
  const safeDashboard = dashboard ?? {
    total_jobs: 0,
    jobs_today: 0,
    high_match_jobs: 0,
    total_applications: 0,
    applications_today: 0,
    pending_approval: 0,
    interviews_scheduled: 0,
    offers_received: 0,
    response_rate: 0,
  };

  const queuedCount = queueStatus?.totalInQueue ?? queueStatus?.queueLength ?? 0;

  // Quota computations
  const safeQuota = quota ?? {
    used: 0,
    limit: 0,
  };
  const rawQuotaLimit = Number(safeQuota.limit ?? 0);
  const isUnlimitedQuota =
    rawQuotaLimit >= 99999 ||
    rawQuotaLimit === -1 ||
    (rawQuotaLimit === 0 && subscription?.plan === "premium");
  const quotaLimit = isUnlimitedQuota ? 0 : Math.max(0, rawQuotaLimit);
  const quotaUsed = Math.max(0, Number(safeQuota.used || 0));
  const quotaRemaining = isUnlimitedQuota
    ? Infinity
    : Math.max(0, quotaLimit - quotaUsed);
  const quotaPercent = isUnlimitedQuota
    ? 0
    : quotaLimit > 0
    ? Math.min(100, Math.round((quotaUsed / quotaLimit) * 100))
    : 0;

  // Circular SVG ring (r = 38, C = 238.76)
  const ringCircumference = 238.76;
  const strokeDashoffset = ringCircumference - (ringCircumference * Math.min(quotaPercent, 100)) / 100;

  // Token graph data extraction
  const tokenSummary = tokenUsageData?.summary ?? {
    total_tokens: 0,
    prev_total_tokens: 0,
    prev_start_date: "",
    prev_end_date: "",
  };

  // Real usage only. Days without usage plot as 0; nothing is invented.
  const tokenTimeline = useMemo(
    () =>
      ((tokenUsageData?.timeline ?? []) as Record<string, unknown>[]).map((t) => ({
        ...t,
        tokens: Number(t.tokens || 0),
        prompt_tokens: Number(t.prompt_tokens || 0),
        completion_tokens: Number(t.completion_tokens || 0),
      })),
    [tokenUsageData?.timeline]
  );

  const hasTokenData = tokenTimeline.some((t) => t.tokens > 0);
  // Input/output split only when the backend recorded it; otherwise one total line.
  const hasTokenSplit = tokenTimeline.some((t) => t.prompt_tokens > 0 || t.completion_tokens > 0);

  const totalTokenFormatted = formatTokenCount(Number(tokenSummary.total_tokens || 0));

  const comparisonText = useMemo(() => {
    if (!tokenSummary.prev_start_date || !tokenSummary.prev_end_date) return "";
    const prev = Number(tokenSummary.prev_total_tokens || 0);
    return `${formatTokenCount(prev)} in ${tokenSummary.prev_start_date} – ${tokenSummary.prev_end_date}`;
  }, [tokenSummary]);

  // Trend lines only where the backend has a real daily series (last 14 days); other cards show none.
  const sparklines = useMemo(() => {
    const act = (perfData?.activity ?? []) as Record<string, unknown>[];
    const series = (key: string) => {
      const vals = act.map((a) => Number(a?.[key] || 0));
      return vals.length >= 2 && vals.some((v) => v > 0) ? vals : undefined;
    };
    return { applied: series("applied"), interviews: series("interviews") };
  }, [perfData?.activity]);

  // Agent handlers
  const handleScrapeJobs = async () => {
    try {
      await runTask("scrape_jobs");
    } catch {
      toast.error("Failed to start scraping task");
    }
  };

  const handleAnalyzeJobs = async () => {
    try {
      await runTask("analyze_jobs");
    } catch {
      toast.error("Failed to start analyzing task");
    }
  };

  const handleQueueJobs = async () => {
    try {
      await runTask("queue_jobs");
    } catch {
      toast.error("Failed to start queueing task");
    }
  };

  const handleApplyQueued = async () => {
    if (ext.status === "connected") {
      setDeployOpen(true);
      return;
    }
    toast.error(
      ext.status === "not_installed"
        ? "Install the Applivo browser extension first (Connect page)."
        : "Connect the Applivo browser extension first (Connect page).",
      {
        action: {
          label: "Open Connect",
          onClick: () => {
            window.location.href = "/connect";
          },
        },
      }
    );
  };

  // Live cache refresh when extension run progresses
  const finishedCount = (ext.run?.items ?? []).filter(
    (i) => i.status === "submitted" || i.status === "failed" || i.status === "skipped"
  ).length;

  useEffect(() => {
    if (!ext.run?.hasRun) return;
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["queue-status"] });
    queryClient.invalidateQueries({ queryKey: ["quota-usage"] });
    queryClient.invalidateQueries({ queryKey: ["jobs", "top-matches"] });
  }, [finishedCount, ext.run?.hasRun, queryClient]);

  // Six Metric Cards definition with comfortable proportions matching Image 2 reference
  const metricCards = useMemo(
    () => [
      {
        id: "total_jobs",
        label: "Total Jobs",
        icon: Briefcase,
        value: safeDashboard.total_jobs.toLocaleString(),
        sub:
          safeDashboard.jobs_today > 0 ? (
            <span className="text-[12px] font-medium text-emerald-400 inline-flex items-center gap-1">
              ↑ +{safeDashboard.jobs_today} today
            </span>
          ) : (
            <span className="text-[12px] text-[var(--app-text-dim)]">none new today</span>
          ),
        sparklineData: undefined as number[] | undefined,
        sparklineColor: "emerald" as const,
      },
      {
        id: "high_match_jobs",
        label: "High Match Jobs",
        icon: TrendingUp,
        value: safeDashboard.high_match_jobs.toLocaleString(),
        sub:
          safeDashboard.high_match_jobs > 0 ? (
            <span className="text-[12px] font-medium text-emerald-400 inline-flex items-center gap-1">
              ≥75% match score
            </span>
          ) : (
            <span className="text-[12px] text-[var(--app-text-dim)]">≥75% match score</span>
          ),
        sparklineData: undefined as number[] | undefined,
        sparklineColor: "emerald" as const,
      },
      {
        id: "applied_jobs",
        label: "Applied Jobs",
        icon: Send,
        value: safeDashboard.total_applications.toLocaleString(),
        sub:
          safeDashboard.applications_today > 0 ? (
            <span className="text-[12px] font-medium text-emerald-400 inline-flex items-center gap-1">
              ↑ +{safeDashboard.applications_today} today
            </span>
          ) : (
            <span className="text-[12px] text-[var(--app-text-dim)]">none today</span>
          ),
        sparklineData: sparklines.applied,
        sparklineColor: "emerald" as const,
      },
      {
        id: "pending_approval",
        label: "Pending Approval",
        icon: Clock,
        value: (safeDashboard.pending_approval || queuedCount).toLocaleString(),
        sub: (
          <span className="text-[12px] text-[var(--app-text-dim)]">
            {queuedCount > 0 ? `${queuedCount} in queue` : "awaiting review"}
          </span>
        ),
        sparklineData: undefined as number[] | undefined,
        sparklineColor: "teal" as const,
      },
      {
        id: "interviews",
        label: "Interviews",
        icon: Calendar,
        value: safeDashboard.interviews_scheduled.toLocaleString(),
        sub:
          safeDashboard.interviews_scheduled > 0 ? (
            <span className="text-[12px] font-medium text-emerald-400 inline-flex items-center gap-1">
              scheduled
            </span>
          ) : (
            <span className="text-[12px] text-[var(--app-text-dim)]">none scheduled</span>
          ),
        sparklineData: sparklines.interviews,
        sparklineColor: "emerald" as const,
      },
      {
        id: "offers",
        label: "Offers",
        icon: CheckCircle2,
        value: safeDashboard.offers_received.toLocaleString(),
        sub:
          safeDashboard.offers_received > 0 ? (
            <span className="text-[12px] font-medium text-emerald-400 inline-flex items-center gap-1">
              received
            </span>
          ) : (
            <span className="text-[12px] text-[var(--app-text-dim)]">none received</span>
          ),
        sparklineData: undefined as number[] | undefined,
        sparklineColor: "emerald" as const,
      },
    ],
    [safeDashboard, queuedCount, sparklines]
  );

  const topJobsList = topJobsData?.items ?? [];

  return (
    <div className="w-full min-w-0 space-y-4 pb-8">
      {/* ── Section B: System Overview Header ── */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
        <PageIntroHeading icon={LayoutGrid} title="System Overview" description="Real-time pipeline monitoring and automated application execution." />

        {/* Primary action buttons */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
          <ActionButton
            label="Scrape"
            activeLabel="Scraping…"
            icon={Play}
            taskKey="scrape_jobs"
            currentTask={currentTask}
            isWorking={isWorking || runActive}
            onClick={handleScrapeJobs}
          />
          <ActionButton
            label="Analyze"
            activeLabel="Analyzing…"
            icon={Zap}
            taskKey="analyze_jobs"
            currentTask={currentTask}
            isWorking={isWorking || runActive}
            onClick={handleAnalyzeJobs}
          />
          <ActionButton
            label="Queue"
            activeLabel="Queueing…"
            icon={Activity}
            taskKey="queue_jobs"
            currentTask={currentTask}
            isWorking={isWorking || runActive}
            onClick={handleQueueJobs}
          />
          <ActionButton
            label="Deploy"
            activeLabel="Deploying…"
            icon={Send}
            taskKey="apply_queued"
            currentTask={runActive ? "apply_queued" : currentTask}
            isWorking={isWorking || runActive}
            onClick={handleApplyQueued}
          />
        </div>
      </header>

      <DeployDialog open={deployOpen} onClose={() => setDeployOpen(false)} />

      {/* ── Section C: Six KPI Cards (OpenRouter-Style Side-Aligned Smooth Sparklines matching Image 2) ── */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {metricCards.map((card) => {
          return (
            <div
              key={card.id}
              className="rounded-2xl border border-[var(--app-border-strong)] [html.light_&]:border-[var(--app-border)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)] bg-[var(--app-card)] p-4 flex flex-col justify-between min-w-0 min-h-[110px]"
            >
              {/* Top: Metric label alone (NO ICON, matching reference Image 2) */}
              <div className="text-[13px] font-medium text-[var(--app-text-dim)] truncate">
                {card.label}
              </div>

              {/* Value, with a trend line beside it only when real daily data exists */}
              <div className="mt-2 flex items-end justify-between gap-2 min-w-0">
                <div className="text-[26px] sm:text-[28px] font-semibold text-[var(--app-text)] tracking-tight leading-none tabular-nums truncate">
                  {card.value}
                </div>
                {card.sparklineData && (
                  <MiniSparkline
                    data={card.sparklineData}
                    id={card.id}
                    color={card.sparklineColor}
                  />
                )}
              </div>

              {/* Status line gets the full card width so it never truncates */}
              <div className="mt-2.5 text-[12px] leading-snug">
                {card.sub}
              </div>
            </div>
          );
        })}
      </section>

      {/* ── Section D: Usage & Automation Section (Proportional 23% / 38% / 39% Layout) ── */}
      <section className="grid grid-cols-1 lg:grid-cols-[23fr_38fr_39fr] gap-3.5">
        {/* ── Card 1: Daily Quota (Centered Circular Indicator ~23%) ── */}
        <div className="rounded-2xl border border-[var(--app-border-strong)] [html.light_&]:border-[var(--app-border)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)] bg-[var(--app-card)] p-4 sm:p-5 flex flex-col justify-between min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)] flex items-center justify-center shrink-0">
              <Zap className="w-3.5 h-3.5 text-[var(--app-text)]" strokeWidth={1.8} />
            </div>
            <h3 className="text-[14px] font-semibold text-[var(--app-text)] leading-tight truncate">
              Daily Quota
            </h3>
          </div>

          {/* Centered Circular Progress Indicator */}
          <div className="flex flex-col items-center justify-center py-2.5">
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="var(--app-border-strong)"
                  strokeWidth="5"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="var(--chart-ink)"
                  strokeWidth="5"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={isUnlimitedQuota ? 0 : strokeDashoffset}
                  strokeLinecap="round"
                  className="transition-all duration-700 ease-out"
                  fill="transparent"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[22px] font-bold text-[var(--app-text)] tracking-tight tabular-nums leading-none">
                  {isUnlimitedQuota ? "∞" : quotaLimit > 0 ? `${quotaPercent}%` : "—"}
                </span>
              </div>
            </div>

            {/* Below Circle: Applications Used / Total */}
            <div className="text-center mt-2">
              {isUnlimitedQuota || quotaLimit > 0 ? (
                <>
                  <div className="text-[13.5px] font-semibold text-[var(--app-text)] tabular-nums tracking-tight">
                    {quotaUsed} / {isUnlimitedQuota ? "∞" : quotaLimit}
                  </div>
                  <div className="text-[11px] text-[var(--app-text-dim)] mt-0.5">Applications today</div>
                </>
              ) : (
                <div className="text-[12px] text-[var(--app-text-dim)]">No daily applications on this plan</div>
              )}
            </div>
          </div>

          <div className="pt-2.5 border-t border-[var(--app-border)] flex items-center justify-between text-[11px] text-[var(--app-text-dim)]">
            {isUnlimitedQuota || quotaLimit > 0 ? (
              <>
                <span>{isUnlimitedQuota ? "Unlimited tier" : `${quotaRemaining} remaining`}</span>
                <span>Resets daily UTC</span>
              </>
            ) : (
              <Link href="/subscription" className="font-medium text-[var(--app-text)] hover:underline inline-flex items-center gap-1">
                See plans
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* ── Card 2: Token Usage (Genuine Double-Line Graph matching Image 1) ── */}
        <div className="rounded-2xl border border-[var(--app-border-strong)] [html.light_&]:border-[var(--app-border)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)] bg-[var(--app-card)] p-4 sm:p-5 flex flex-col justify-between min-w-0">
          <div>
            {/* Header: Clean Title + Dropdown Pill + Three dots button (NO ICON matching Image 1) */}
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[15px] font-semibold text-[var(--app-text)] leading-tight tracking-tight">
                Token Usage
              </h3>

              <div className="flex items-center gap-1.5 relative shrink-0">
                {/* Time-range Selector Pill */}
                <div className="relative">
                  <button
                    onClick={() => setRangeMenuOpen(!rangeMenuOpen)}
                    className="h-7 px-2.5 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border-strong)] text-[12px] font-medium text-[var(--app-text)] flex items-center gap-1 hover:bg-[var(--app-active)] transition-colors"
                  >
                    <span className="capitalize">{tokenRange === "day" ? "Day" : tokenRange === "week" ? "Week" : "Month"}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                  </button>

                  {rangeMenuOpen && (
                    <div className="absolute right-0 mt-1 w-24 rounded-lg bg-[var(--app-menu)] border border-[var(--app-border-strong)] shadow-xl py-1 z-30 text-[11.5px]">
                      {(["day", "week", "month"] as const).map((r) => (
                        <button
                          key={r}
                          onClick={() => {
                            setTokenRange(r);
                            setRangeMenuOpen(false);
                          }}
                          className={cn(
                            "w-full text-left px-3 py-1.5 hover:bg-[var(--app-hover)] capitalize transition-colors",
                            tokenRange === r
                              ? "text-[var(--app-text)] font-medium bg-[var(--app-nested)]"
                              : "text-[var(--app-text-dim)]"
                          )}
                        >
                          {r === "day" ? "Day" : r === "week" ? "Week" : "Month"}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Options button */}
                <button
                  onClick={() => toast.info("Token usage reflects AI model inference consumption for matching and analysis.")}
                  className="w-7 h-7 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border-strong)] flex items-center justify-center text-[var(--app-text-dim)] hover:text-[var(--app-text)] transition-colors"
                  title="Token usage options"
                >
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Main Statistic & Subtitle (Serif Typography matching Image 1) */}
            <div className="mt-3">
              <div className="font-serif text-[30px] sm:text-[34px] font-normal text-[var(--app-text)] tracking-tight leading-none tabular-nums">
                {totalTokenFormatted}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[var(--app-text-dim)]">
                {comparisonText && <span>Previous period: {comparisonText}</span>}
                {hasTokenData && hasTokenSplit && (
                  <span className="inline-flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-[2px] rounded bg-[var(--cc-14b8a6)]" />Input</span>
                    <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-[2px] rounded bg-[var(--chart-ink)]" />Output</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Genuine Double-Line Graph: Teal (Input) & White (Output) with Right Y-Axis */}
          <div className="mt-3 h-[155px] w-full min-w-0 relative">
            {tokenUsageLoading ? (
              <div className="h-full flex items-center justify-center text-[12px] text-[var(--app-text-dim)] gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading metrics...</span>
              </div>
            ) : !hasTokenData ? (
              <div className="h-full flex flex-col items-center justify-center text-center rounded-xl border border-dashed border-[var(--app-border)]">
                <p className="text-[12.5px] font-medium text-[var(--app-text)]">No AI usage in this period</p>
                <p className="text-[11.5px] text-[var(--app-text-dim)] mt-1">Analyzing jobs and drafting answers will show up here.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={tokenTimeline}
                  margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
                >
                  <defs>
                    {/* Series 1: Input Tokens (Teal / Cyan glowing gradient matching Image 1) */}
                    <linearGradient id="promptTokensGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--cc-14b8a6)" stopOpacity={0.24} />
                      <stop offset="100%" stopColor="var(--cc-14b8a6)" stopOpacity={0.0} />
                    </linearGradient>

                    {/* Series 2: Output Tokens (Crisp white gradient matching Image 1) */}
                    <linearGradient id="completionTokensGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-ink)" stopOpacity={0.15} />
                      <stop offset="100%" stopColor="var(--chart-ink)" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    vertical={false}
                    horizontal={true}
                    stroke="var(--chart-grid)"
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="display_date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                    dy={6}
                    interval="preserveStartEnd"
                  />

                  <YAxis
                    orientation="right"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                    tickFormatter={(v) => formatTokenCount(v)}
                    domain={[0, (dataMax: number) => (dataMax > 0 ? Math.ceil(dataMax * 1.15) : 200000)]}
                    width={48}
                  />

                  <Tooltip content={<TokenChartTooltip />} />

                  {/* Series 1: Input Tokens, or total tokens when no split was recorded */}
                  <Area
                    type="monotone"
                    dataKey={hasTokenSplit ? "prompt_tokens" : "tokens"}
                    name={hasTokenSplit ? "Input Tokens" : "Tokens"}
                    stroke="var(--cc-14b8a6)"
                    strokeWidth={1.8}
                    fillOpacity={1}
                    fill="url(#promptTokensGrad)"
                    dot={false}
                    activeDot={{ r: 3.5, fill: "var(--cc-14b8a6)" }}
                  />

                  {/* Series 2: Output Tokens (only when the split is recorded) */}
                  {hasTokenSplit && <Area
                    type="monotone"
                    dataKey="completion_tokens"
                    name="Output Tokens"
                    stroke="var(--chart-ink)"
                    strokeWidth={1.8}
                    fillOpacity={1}
                    fill="url(#completionTokensGrad)"
                    dot={false}
                    activeDot={{ r: 3.5, fill: "var(--chart-ink)" }}
                  />}
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* ── Card 3: Automation Agent (~39%) ── */}
        <div className="md:col-span-2 lg:col-span-1 rounded-2xl border border-[var(--app-border-strong)] [html.light_&]:border-[var(--app-border)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)] bg-[var(--app-card)] p-4 sm:p-5 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)] flex items-center justify-center shrink-0">
                  <Activity className="w-3.5 h-3.5 text-[var(--app-text)]" strokeWidth={1.8} />
                </div>
                <h3 className="text-[14px] font-semibold text-[var(--app-text)] leading-tight truncate">
                  Automation Agent
                </h3>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--app-nested)] border border-[var(--app-border)] shrink-0">
                {isWorking || runActive ? (
                  <>
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-[11px] font-medium text-emerald-400">Running</span>
                  </>
                ) : ext.status === "connected" ? (
                  <>
                    <span className="inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                    <span className="text-[11px] font-medium text-[var(--app-text)]">Agent Idle</span>
                  </>
                ) : (
                  <>
                    <span className="inline-flex rounded-full h-1.5 w-1.5 bg-zinc-400"></span>
                    <span className="text-[11px] font-medium text-[var(--app-text-dim)]">Standby</span>
                  </>
                )}
              </div>
            </div>

            {/* Current Pipeline Task */}
            <div className="mt-2.5 p-2.5 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider text-[var(--app-text-dim)] font-medium">
                  Current Pipeline Task
                </span>
                <span className="px-2 py-0.5 rounded bg-[var(--app-inset)] border border-[var(--app-border-strong)] text-[10px] text-[var(--app-text)] font-medium">
                  {currentTask || runActive ? "Running" : "Ready"}
                </span>
              </div>
              <p className="text-[12px] font-medium text-[var(--app-text)] mt-1 truncate">
                {currentTask
                  ? formatTaskName(currentTask)
                  : runActive
                  ? "Submitting queued applications via browser..."
                  : "Standing by for scheduled run or manual trigger"}
              </p>
            </div>

            {/* Mini Pipeline Stats Strip */}
            <div className="grid grid-cols-3 gap-2 mt-2.5 text-center">
              <div className="p-2 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)]">
                <div className="text-[15px] font-semibold text-[var(--app-text)] tabular-nums">
                  {safeDashboard.jobs_today}
                </div>
                <div className="text-[10.5px] text-[var(--app-text-dim)] mt-0.5 truncate font-normal">
                  Jobs today
                </div>
              </div>
              <div className="p-2 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)]">
                <div className="text-[15px] font-semibold text-[var(--app-text)] tabular-nums">
                  {safeDashboard.applications_today}
                </div>
                <div className="text-[10.5px] text-[var(--app-text-dim)] mt-0.5 truncate font-normal">
                  Applied today
                </div>
              </div>
              <div className="p-2 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)]">
                <div className="text-[15px] font-semibold text-[var(--app-text)] tabular-nums">
                  {safeDashboard.total_jobs > 0
                    ? Math.round((safeDashboard.high_match_jobs / safeDashboard.total_jobs) * 100)
                    : 0}
                  %
                </div>
                <div className="text-[10.5px] text-[var(--app-text-dim)] mt-0.5 truncate font-normal">
                  Match Rate
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2.5 mt-2.5 border-t border-[var(--app-border)] flex items-center justify-between gap-2 text-[11px] text-[var(--app-text-dim)]">
            <span className="truncate">
              {ext.status === "connected"
                ? "Companion Chrome extension connected"
                : "Companion extension standby"}
            </span>
            <Link
              href="/connect"
              className="font-medium text-[var(--app-text)] hover:underline inline-flex items-center gap-1 transition-colors shrink-0"
            >
              Agent Settings
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Active Extension Run Panel (Conditional when active run exists) ── */}
      {runActive && (
        <RunPanel
          totalJobs={safeDashboard.total_jobs}
          jobsToday={safeDashboard.jobs_today}
          highMatchJobs={safeDashboard.high_match_jobs}
          queueLength={queuedCount}
          currentTask={currentTask}
        />
      )}

      {/* ── Section E: Top Job Matches (Full-Width Comfortable Section) ── */}
      <section className="rounded-xl border border-[var(--app-border-strong)] [html.light_&]:border-[var(--app-border)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)] bg-[var(--app-card)] overflow-hidden">
        {/* Section Header */}
        <div className="px-5 py-4 border-b border-[var(--app-border)] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold text-[var(--app-text)] tracking-tight">
              Top Job Matches
            </h2>
            <p className="text-[12px] text-[var(--app-text-dim)] mt-0.5">
              Highest AI compatibility scores curated for your profile
            </p>
          </div>
          <Link
            href="/jobs"
            className="text-[12px] font-medium text-[var(--app-text-dim)] hover:text-[var(--app-text)] inline-flex items-center gap-1 transition-colors shrink-0"
          >
            View all
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Top Jobs Rows */}
        <div className="divide-y divide-[var(--app-border)]">
          {topJobsLoading ? (
            <div className="p-8 text-center text-[12.5px] text-[var(--app-text-dim)] flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[var(--app-text-dim)]" />
              Loading top matching jobs...
            </div>
          ) : topJobsList.length === 0 ? (
            <div className="p-8 text-center text-[12.5px] text-[var(--app-text-dim)]">
              <p>No job matches found yet.</p>
              <button
                onClick={handleScrapeJobs}
                className="mt-2 text-[12px] font-medium text-[var(--app-text)] underline hover:opacity-80"
              >
                Run Scrape to discover new opportunities
              </button>
            </div>
          ) : (
            topJobsList.slice(0, 5).map((job: TopJob) => {
              const matchScore =
                job.analysis?.match_score != null && job.analysis.match_score > 0
                  ? Math.round(job.analysis.match_score)
                  : job.match_score != null && job.match_score > 0
                  ? Math.round(job.match_score)
                  : null; // not scored yet: show no badge rather than a made-up number

              const cap = (v: string) =>
                v.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

              const workMode =
                job.work_mode && job.work_mode !== "unknown" && job.work_mode !== "UNKNOWN"
                  ? cap(String(job.work_mode))
                  : null;

              const employmentType =
                job.job_type && job.job_type !== "unknown" && job.job_type !== "UNKNOWN"
                  ? cap(String(job.job_type))
                  : "Internship";

              const locationOrWorkMode = job.location?.trim() || workMode || "Work from home";
              const formattedDate = formatJobDate(job.posted_at || job.created_at);

              return (
                <div
                  key={job.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[var(--app-hover)] transition-colors min-w-0"
                >
                  {/* Left: Building icon in rounded box & Job Details */}
                  <div className="flex items-center gap-3 min-w-0">
                    {job.company_logo_url ? (
                      <CompanyLogo
                        companyName={job.company_name ?? job.company}
                        src={job.company_logo_url}
                        size="md"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-xl bg-[var(--app-nested)] border border-[var(--app-border)] flex items-center justify-center shrink-0 text-[var(--app-text-dim)]">
                        <Building2 className="w-4 h-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="text-[13.5px] font-medium text-[var(--app-text)] truncate leading-snug">
                        {job.title}
                      </h4>
                      <p className="text-[12px] text-[var(--app-text-dim)] truncate mt-0.5">
                        {[job.company_name ?? job.company, locationOrWorkMode].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>

                  {/* Right: Badges & Action */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    {/* Employment Type Pill */}
                    <span className="hidden sm:inline-flex px-2.5 py-1 rounded-md text-[11px] font-medium bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text-dim)]">
                      {employmentType}
                    </span>

                    {/* Match Score Badge */}
                    {matchScore != null ? (
                      <span className="px-2.5 py-1 rounded-md text-[11.5px] font-semibold bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text)] tabular-nums">
                        {matchScore}% Match
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 text-[11.5px] text-[var(--app-label)]">Not scored</span>
                    )}

                    {/* Posted Time */}
                    <span className="hidden md:inline-flex text-[11.5px] text-[var(--app-text-dim)] tabular-nums min-w-[75px] text-right">
                      {formattedDate}
                    </span>

                    {/* Direct External / Apply Action */}
                    <a
                      href={job.source_url || `/jobs?id=${job.id}`}
                      target={job.source_url ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="h-8 px-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] hover:bg-[var(--app-hover)] text-[var(--app-text)] text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>Apply</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[var(--app-text-dim)]" />
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}

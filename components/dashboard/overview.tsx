"use client";

/* Dashboard overview components.
 * Inspired by Linear, Stripe, and Vercel SaaS analytics:
 * Minimal, restrained, responsive, and works seamlessly in light and dark modes.
 * Real data only; zero placeholder/fake metrics.
 */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  ExternalLink,
  Lock,
  Bot,
  Briefcase,
  FileText,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  Zap,
  Activity,
  Square,
  Loader2,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { motion, useSpring } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { extApi, type ExtRun, type ExtRunStage } from "@/lib/api";
import { useExtension } from "@/lib/extension";
import { useThemePreference } from "@/lib/theme-client";
import { cn, getStatusClass, getStatusLabel, timeAgo } from "@/lib/utils";
import { toast } from "sonner";

export const card =
  "rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-card)] text-[var(--app-text)] transition-colors";

export const RANGES = [
  { days: 7, label: "7D" },
  { days: 30, label: "30D" },
  { days: 90, label: "90D" },
] as const;

const SOURCE_LABELS: Record<string, string> = {
  internshala: "Internshala",
  linkedin: "LinkedIn",
  indeed: "Indeed",
  naukri: "Naukri",
  wellfound: "Wellfound",
  greenhouse: "Greenhouse",
  lever: "Lever",
  workday: "Workday",
  remoteok: "RemoteOK",
  manual: "Manual",
  company_site: "Company site",
};

export const sourceLabel = (s?: string | null) =>
  s ? SOURCE_LABELS[s.toLowerCase()] || s.charAt(0).toUpperCase() + s.slice(1) : "—";

/* ─── Animated Number Helper ─── */
export function AnimatedNumber({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const spring = useSpring(0, { mass: 0.8, stiffness: 85, damping: 16 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useEffect(() => {
    const unsub = spring.on("change", (v) => setDisplay(Math.round(v)));
    return unsub;
  }, [spring]);

  return (
    <span>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ─── Time Range Switch ─── */
export function RangeTabs({
  value,
  onChange,
}: {
  value: number;
  onChange: (d: number) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Time range selector"
      className="inline-flex items-center gap-0.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] p-0.5"
    >
      {RANGES.map((r) => {
        const isSelected = value === r.days;
        return (
          <button
            key={r.days}
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(r.days)}
            className={cn(
              "h-7 px-3 rounded-md text-[12px] font-medium tabular-nums transition-all",
              isSelected
                ? "bg-[var(--app-card)] text-[var(--app-text)] shadow-xs border border-[var(--app-border-strong)]"
                : "text-[var(--app-text-dim)] hover:text-[var(--app-text)] hover:bg-[var(--app-hover)]"
            )}
          >
            {r.label}
          </button>
        );
      })}
    </div>
  );
}

/* ─── Trend Pill / Delta ─── */
function TrendPill({
  cur,
  prev,
  days,
}: {
  cur: number;
  prev: number | null | undefined;
  days: number;
}) {
  if (prev === null || prev === undefined) return null;
  const title = `vs previous ${days} days (${prev})`;

  if (prev === 0 && cur === 0) {
    return (
      <span title={title} className="text-[11px] text-[var(--app-label)]">
        0%
      </span>
    );
  }
  if (prev === 0) {
    return (
      <span
        title={title}
        className="inline-flex items-center gap-0.5 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-medium text-emerald-500 dark:text-emerald-400"
      >
        New
      </span>
    );
  }

  const pct = Math.round(((cur - prev) / prev) * 100);
  if (pct === 0) {
    return (
      <span title={title} className="text-[11px] text-[var(--app-label)]">
        0%
      </span>
    );
  }

  const up = pct > 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;

  return (
    <span
      title={title}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums",
        up
          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "bg-red-500/10 text-red-600 dark:text-red-400"
      )}
    >
      <Icon className="h-3 w-3" aria-hidden />
      {Math.abs(pct)}%
    </span>
  );
}

/* ─── KPI Strip (Section 2) ─── */
export type Kpi = {
  label: string;
  value: number;
  prev?: number | null;
  sub?: string;
  href?: string;
  locked?: boolean;
};

export function KpiStrip({
  items,
  days,
  loading,
}: {
  items: Kpi[];
  days: number;
  loading?: boolean;
}) {
  return (
    <div
      className={cn(
        card,
        "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[var(--app-border)] overflow-hidden"
      )}
    >
      {items.map((k) => {
        const content = (
          <div className="flex h-full flex-col justify-between p-4 group hover:bg-[var(--app-hover)] transition-colors">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-[var(--app-text-dim)] truncate">
                {k.label}
              </span>
              {k.locked ? (
                <span
                  title="Available on Pro"
                  className="p-1 rounded bg-[var(--app-nested)] text-[var(--app-label)]"
                >
                  <Lock className="h-3 w-3" />
                </span>
              ) : (
                <TrendPill cur={k.value} prev={k.prev} days={days} />
              )}
            </div>

            <div className="mt-3">
              {loading ? (
                <div className="h-7 w-20 rounded bg-[var(--app-nested)] animate-pulse" />
              ) : (
                <div className="text-[24px] font-semibold tracking-tight text-[var(--app-text)] tabular-nums leading-none">
                  {k.locked ? "—" : <AnimatedNumber value={k.value} />}
                </div>
              )}
              <p className="mt-1 text-[11px] text-[var(--app-label)] truncate">
                {k.locked
                  ? "Pro Plan"
                  : k.sub || (k.prev !== undefined && k.prev !== null ? `vs prior ${days}d` : "All-time")}
              </p>
            </div>
          </div>
        );

        return (
          <div key={k.label} className="min-w-0">
            {k.href && !k.locked ? (
              <Link href={k.href} className="block h-full">
                {content}
              </Link>
            ) : (
              content
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── Quick Actions Strip (Section 10) ─── */
export function QuickActionsStrip() {
  const actions = [
    {
      label: "Find Jobs",
      href: "/jobs",
      icon: Search,
      description: "Discover high-match roles",
    },
    {
      label: "View Applications",
      href: "/applications",
      icon: Briefcase,
      description: "Manage your active submissions",
    },
    {
      label: "Manage Resume",
      href: "/resumes",
      icon: FileText,
      description: "Review and tailor ATS resumes",
    },
    {
      label: "AI Assistant",
      href: "/chat",
      icon: Bot,
      description: "Get personalized career guidance",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {actions.map((act) => {
        const Icon = act.icon;
        return (
          <Link
            key={act.label}
            href={act.href}
            className={cn(
              card,
              "flex items-center gap-3 p-3.5 hover:border-[var(--app-border-emph)] hover:bg-[var(--app-hover)] transition-all group"
            )}
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Icon className="w-4 h-4 text-[var(--app-text)]" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-[13px] font-medium text-[var(--app-text)] truncate leading-tight group-hover:text-[var(--app-text)]">
                {act.label}
              </h4>
              <p className="text-[11px] text-[var(--app-text-dim)] truncate mt-0.5">
                {act.description}
              </p>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--app-label)] shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
        );
      })}
    </div>
  );
}

/* ─── Activity Chart (Section 3) ─── */
export type ActivityPoint = {
  date?: string;
  name: string;
  applied: number;
  responses: number;
  interviews?: number;
};

type TipProps = {
  active?: boolean;
  label?: string;
  payload?: {
    dataKey?: string | number;
    name?: string;
    value?: number;
    stroke?: string;
    color?: string;
    payload?: { date?: string };
  }[];
};

function ActivityTip({ active, payload, label }: TipProps) {
  if (!active || !payload?.length) return null;
  const date = payload[0]?.payload?.date;
  const title = date
    ? new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      })
    : label;

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/95 backdrop-blur-md px-3.5 py-2.5 text-[12px] shadow-xl space-y-2 min-w-[170px]">
      <div className="font-medium text-zinc-400 border-b border-zinc-800/80 pb-1.5 text-[11.5px]">
        {title}
      </div>
      <div className="space-y-1.5">
        {[...payload]
          .sort((a, b) => (a.dataKey === "applied" ? -1 : 1))
          .map((p) => {
            const isApp = p.dataKey === "applied";
            const dotStyle = isApp
              ? "bg-zinc-100 border border-zinc-400"
              : "bg-teal-500 border border-teal-600 dark:border-teal-400";
          return (
            <div
              key={String(p.dataKey)}
              className="flex items-center justify-between gap-5 text-[12px]"
            >
              <span className="flex items-center gap-2 text-zinc-400">
                <span className={cn("h-2 w-2 rounded-full shrink-0 shadow-2xs", dotStyle)} />
                <span>{p.name}</span>
              </span>
              <span className="tabular-nums font-semibold text-zinc-100">
                {p.value?.toLocaleString() ?? 0}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ActivityChart({
  data,
  days,
  loading,
}: {
  data: ActivityPoint[];
  days: number;
  loading?: boolean;
}) {
  const { resolved } = useThemePreference();
  const isDark = resolved !== "light";

  const applied = data.reduce((n, d) => n + (d.applied || 0), 0);
  const responses = data.reduce((n, d) => n + (d.responses || 0), 0);
  const empty = !loading && applied + responses === 0;

  // ── Palette Configuration: Token Usage Aesthetic ──
  const appLine = isDark ? "#f4f4f5" : "#18181b";
  const appFill = isDark ? "#ffffff" : "#18181b";
  const appTopOpacity = isDark ? 0.24 : 0.14;
  const appMidOpacity = isDark ? 0.06 : 0.03;

  const respLine = isDark ? "#14b8a6" : "#0d9488";
  const respFill = isDark ? "#14b8a6" : "#0d9488";
  const respTopOpacity = isDark ? 0.28 : 0.18;
  const respMidOpacity = isDark ? 0.08 : 0.04;

  const gridStroke = isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(0, 0, 0, 0.06)";
  const axisColor = isDark ? "#71717a" : "#71717a";
  const cursorStroke = isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.25)";

  return (
    <section className={cn(card, "p-5 flex flex-col justify-between h-full")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight">
            Application Activity
          </h3>
          <p className="mt-0.5 text-[12px] text-[var(--app-text-dim)]">
            {loading
              ? "Loading activity…"
              : `${applied} applied · ${responses} responses across ${days} days`}
          </p>
        </div>
        <div className="flex items-center gap-4 text-[12px] text-[var(--app-text-dim)]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2 w-2 rounded-full bg-zinc-100 border border-zinc-500 shadow-2xs" />
            Applications
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2 w-2 rounded-full bg-teal-500 border border-teal-600 dark:border-teal-400 shadow-2xs" />
            Responses
          </span>
        </div>
      </div>

      <div
        className="mt-4 h-[240px] w-full"
        role="img"
        aria-label={`Daily applications and employer responses for the last ${days} days`}
      >
        {loading ? (
          <div className="h-full rounded-lg bg-[var(--app-nested)] animate-pulse" />
        ) : empty ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--app-border-strong)] text-center p-4">
            <p className="text-[13px] text-[var(--app-text-dim)]">
              No application activity recorded in the last {days} days.
            </p>
            <Link
              href="/jobs"
              className="text-[12px] font-medium text-[var(--app-text)] underline underline-offset-2 hover:opacity-80"
            >
              Browse and queue matching jobs
            </Link>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 12, right: 6, left: 10, bottom: 4 }}
            >
              <defs>
                {/* Applications gradient fill (Subtle fading off-white) */}
                <linearGradient id="dash-applied-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={appFill} stopOpacity={appTopOpacity} />
                  <stop offset="55%" stopColor={appFill} stopOpacity={appMidOpacity} />
                  <stop offset="100%" stopColor={appFill} stopOpacity={0} />
                </linearGradient>

                {/* Responses gradient fill (Restrained muted teal) */}
                <linearGradient id="dash-responses-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={respFill} stopOpacity={respTopOpacity} />
                  <stop offset="55%" stopColor={respFill} stopOpacity={respMidOpacity} />
                  <stop offset="100%" stopColor={respFill} stopOpacity={0} />
                </linearGradient>
              </defs>

              {/* Minimal dashed horizontal gridlines, zero vertical gridlines */}
              <CartesianGrid
                stroke={gridStroke}
                vertical={false}
                strokeDasharray="4 4"
              />

              {/* XAxis: Compact, evenly spaced date labels without clutter */}
              <XAxis
                dataKey="name"
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={24}
              />

              {/* YAxis: Right-oriented clean numbers with K formatting if values grow */}
              <YAxis
                orientation="right"
                allowDecimals={false}
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={36}
                tickFormatter={(val: number) =>
                  val >= 1000
                    ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`
                    : String(val)
                }
              />

              {/* Hover tooltip with subtle dashed vertical guide */}
              <Tooltip
                content={<ActivityTip />}
                cursor={{
                  stroke: cursorStroke,
                  strokeDasharray: "3 3",
                  strokeWidth: 1,
                }}
              />

              {/* Responses series: Muted teal line with soft translucent gradient underneath */}
              <Area
                isAnimationActive={false}
                type="monotone"
                dataKey="responses"
                name="Responses"
                stroke={respLine}
                strokeWidth={2}
                fill="url(#dash-responses-grad)"
                dot={false}
                activeDot={{
                  r: 4,
                  fill: respLine,
                  stroke: isDark ? "#18181b" : "#ffffff",
                  strokeWidth: 2,
                }}
              />

              {/* Applications series: Crisp off-white line with soft gradient area */}
              <Area
                isAnimationActive={false}
                type="monotone"
                dataKey="applied"
                name="Applications"
                stroke={appLine}
                strokeWidth={2}
                fill="url(#dash-applied-grad)"
                dot={false}
                activeDot={{
                  r: 4,
                  fill: appLine,
                  stroke: isDark ? "#18181b" : "#ffffff",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}

/* ─── Funnel Card (Section 4) ─── */
export type FunnelStage = {
  key: string;
  name: string;
  count: number;
  conversion_rate: number | null;
  filter_status?: string;
};

export function FunnelCard({
  stages,
  days,
  loading,
}: {
  stages: FunnelStage[];
  days: number;
  loading?: boolean;
}) {
  const top = Math.max(1, ...stages.map((s) => s.count));

  return (
    <section className={cn(card, "flex flex-col justify-between p-5 h-full")}>
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight">
            Application Funnel
          </h3>
          <span className="text-[11px] font-medium text-[var(--app-label)]">
            {days}D Scope
          </span>
        </div>
        <p className="mt-0.5 text-[12px] text-[var(--app-text-dim)]">
          Stage-to-stage conversion rates
        </p>
      </div>

      <ul className="mt-5 space-y-4 flex-1 flex flex-col justify-around">
        {(loading ? [] : stages).map((s, i) => {
          const widthPct = Math.max(s.count ? 4 : 0, (s.count / top) * 100);
          return (
            <li key={s.key}>
              <Link
                href={`/applications${s.filter_status ? `?status=${s.filter_status}` : ""}`}
                className="group block"
              >
                <div className="flex items-baseline justify-between text-[12px]">
                  <span className="text-[var(--app-text-dim)] group-hover:text-[var(--app-text)] transition-colors font-medium">
                    {s.name}
                  </span>
                  <div className="flex items-baseline gap-2">
                    {i > 0 && s.conversion_rate !== null && (
                      <span className="text-[11px] text-[var(--app-label)] tabular-nums">
                        {s.conversion_rate}%
                      </span>
                    )}
                    <span className="font-semibold text-[var(--app-text)] tabular-nums">
                      {s.count}
                    </span>
                  </div>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-[var(--app-nested)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--chart-ink)] transition-all duration-500"
                    style={{
                      width: `${widthPct}%`,
                      opacity: 1 - i * 0.16,
                    }}
                  />
                </div>
              </Link>
            </li>
          );
        })}
        {loading &&
          [0, 1, 2, 3].map((i) => (
            <li key={i} className="h-8 rounded bg-[var(--app-nested)] animate-pulse" />
          ))}
      </ul>

      <div className="mt-4 pt-3 border-t border-[var(--app-border)] flex items-center justify-between text-[11px] text-[var(--app-label)]">
        <span>Conversion from preceding stage</span>
        <Link
          href="/applications"
          className="text-[var(--app-text)] hover:underline inline-flex items-center gap-0.5"
        >
          View queue <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
    </section>
  );
}

/* ─── Compact Automation Overview Panel (Section 5) ─── */
interface CompactAutomationPanelProps {
  totalJobs?: number;
  jobsToday?: number;
  highMatchJobs?: number;
  queueLength?: number;
  currentTask?: string | null;
}

export function CompactAutomationPanel({
  totalJobs = 0,
  jobsToday = 0,
  highMatchJobs = 0,
  queueLength = 0,
  currentTask = null,
}: CompactAutomationPanelProps) {
  const { stopRun } = useExtension();
  const qc = useQueryClient();
  const [dismissed, setDismissed] = useState<string | null>(null);

  const { data: run } = useQuery({
    queryKey: ["ext-run-latest"],
    queryFn: () => extApi.latestRun().then((r) => r.data.run),
    refetchInterval: (q) => (q.state.data?.status === "active" ? 3000 : false),
    staleTime: 5000,
  });

  const count = (...stages: ExtRunStage[]) =>
    run ? run.items.filter((i) => stages.includes(i.stage)).length : 0;

  const submittedCount = count("submitted");
  const failedCount = count("failed", "outcome_unknown");
  const skippedCount = count("skipped", "already_applied");
  const totalItems = run?.items?.length || 0;
  const finishedCount = submittedCount + failedCount + skippedCount;
  const isActiveRun = run?.status === "active";

  const handleStop = async () => {
    if (!run) return;
    try {
      await extApi.cancelRun(run.id);
    } catch {
      toast.error("Could not stop application run");
    }
    await stopRun();
    await qc.invalidateQueries({ queryKey: ["ext-run-latest"] });
  };

  const lastRunText = run?.ended_at
    ? `Completed ${timeAgo(run.ended_at)}`
    : run?.created_at
    ? `Started ${timeAgo(run.created_at)}`
    : "No recent runs";

  return (
    <section className={cn(card, "p-4 space-y-3.5")}>
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="w-7 h-7 rounded-md bg-[var(--app-nested)] border border-[var(--app-border)] flex items-center justify-center shrink-0">
            <Zap className="w-3.5 h-3.5 text-[var(--app-text)]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[13.5px] font-semibold text-[var(--app-text)] tracking-tight">
                Automation Activity
              </h3>
              <span
                className={cn(
                  "px-2 py-0.5 rounded-full text-[11px] font-medium border inline-flex items-center gap-1",
                  isActiveRun
                    ? "bg-blue-500/10 text-blue-500 dark:text-blue-400 border-blue-500/20"
                    : run?.status === "completed"
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                    : "bg-[var(--app-nested)] text-[var(--app-text-dim)] border-[var(--app-border)]"
                )}
              >
                {isActiveRun && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
                {isActiveRun
                  ? "Running"
                  : run?.status === "completed"
                  ? "Completed"
                  : run?.status === "cancelled"
                  ? "Stopped"
                  : "Ready"}
              </span>
            </div>
            <p className="text-[11px] text-[var(--app-text-dim)] mt-0.5">
              {lastRunText}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          {isActiveRun && (
            <button
              onClick={() => void handleStop()}
              className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-red-500/10 hover:bg-red-500/20 text-red-500 dark:text-red-400 text-[12px] font-medium border border-red-500/20 transition-colors"
            >
              <Square className="h-3 w-3" />
              <span>Stop run</span>
            </button>
          )}
          <Link
            href="/applications"
            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-[var(--app-nested)] hover:bg-[var(--app-hover)] text-[var(--app-text)] text-[12px] font-medium border border-[var(--app-border)] transition-colors"
          >
            <span>View details</span>
            <ChevronRight className="w-3 h-3 text-[var(--app-label)]" />
          </Link>
        </div>
      </div>

      {/* 7 Clean Horizontal Workflow Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1 border-t border-[var(--app-border)]">
        <div className="p-2.5 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)]">
          <span className="text-[11px] text-[var(--app-label)] block truncate">Scraped</span>
          <span className="text-[16px] font-semibold text-[var(--app-text)] tabular-nums mt-0.5 block">
            {totalJobs.toLocaleString()}
          </span>
          <span className="text-[10px] text-[var(--app-text-dim)] truncate block mt-0.5">
            {jobsToday > 0 ? `+${jobsToday} today` : "Total catalog"}
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)]">
          <span className="text-[11px] text-[var(--app-label)] block truncate">Analyzed</span>
          <span className="text-[16px] font-semibold text-[var(--app-text)] tabular-nums mt-0.5 block">
            {highMatchJobs.toLocaleString()}
          </span>
          <span className="text-[10px] text-[var(--app-text-dim)] truncate block mt-0.5">
            High match (≥75%)
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)]">
          <span className="text-[11px] text-[var(--app-label)] block truncate">In Queue</span>
          <span className="text-[16px] font-semibold text-[var(--app-text)] tabular-nums mt-0.5 block">
            {queueLength}
          </span>
          <span className="text-[10px] text-[var(--app-text-dim)] truncate block mt-0.5">
            Ready to deploy
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)]">
          <span className="text-[11px] text-[var(--app-label)] block truncate">Submitted</span>
          <span className="text-[16px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5 block">
            {submittedCount}
          </span>
          <span className="text-[10px] text-[var(--app-text-dim)] truncate block mt-0.5">
            Successful run
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)]">
          <span className="text-[11px] text-[var(--app-label)] block truncate">Failed</span>
          <span
            className={cn(
              "text-[16px] font-semibold tabular-nums mt-0.5 block",
              failedCount > 0 ? "text-red-500 dark:text-red-400" : "text-[var(--app-text)]"
            )}
          >
            {failedCount}
          </span>
          <span className="text-[10px] text-[var(--app-text-dim)] truncate block mt-0.5">
            Errors caught
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)]">
          <span className="text-[11px] text-[var(--app-label)] block truncate">Skipped</span>
          <span className="text-[16px] font-semibold text-[var(--app-text)] tabular-nums mt-0.5 block">
            {skippedCount}
          </span>
          <span className="text-[10px] text-[var(--app-text-dim)] truncate block mt-0.5">
            Duplicate / Filtered
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)]">
          <span className="text-[11px] text-[var(--app-label)] block truncate">Run Status</span>
          <span className="text-[14px] font-semibold text-[var(--app-text)] mt-1 block truncate">
            {currentTask ? "Working…" : isActiveRun ? "Deploying" : "Standby"}
          </span>
          <span className="text-[10px] text-[var(--app-text-dim)] truncate block mt-0.5">
            {isActiveRun ? `${finishedCount} of ${totalItems}` : "Agent idle"}
          </span>
        </div>
      </div>
    </section>
  );
}

/* ─── AI Usage Card (Section 6) ─── */
function formatTokenCount(tokens: number): string {
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
  if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(1)}k`;
  return tokens.toLocaleString();
}

export interface DailyTokenUsage {
  date: string;
  day: string;
  tokens: number;
}

export interface AnalyzeBudgetInfo {
  is_unlimited?: boolean;
  used_day_tokens?: number;
  used_month_tokens?: number;
  monthly_limit_tokens?: number;
  remaining_month_tokens?: number;
  run_limit_tokens?: number;
  history_7d?: DailyTokenUsage[];
  [key: string]: unknown;
}

export function AIUsageCard({ budget }: { budget?: AnalyzeBudgetInfo | null }) {
  const isUnlimited = Boolean(budget?.is_unlimited);
  const usedDay = Number(budget?.used_day_tokens || 0);
  const usedMonth = Number(budget?.used_month_tokens || 0);
  const limit = Number(budget?.monthly_limit_tokens || 0);

  const history7d = Array.isArray(budget?.history_7d) ? budget.history_7d : [];
  const hasHistory = history7d.length > 0 && history7d.some((d) => (d.tokens || 0) > 0);
  const maxDailyTokens = hasHistory
    ? Math.max(...history7d.map((d) => d.tokens || 0), 1)
    : 1;
  const history7dTotal = hasHistory
    ? history7d.reduce((acc, d) => acc + (d.tokens || 0), 0)
    : 0;

  return (
    <div className={cn(card, "p-4 flex flex-col justify-between h-full")}>
      <div>
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-[var(--app-nested)] border border-[var(--app-border)] flex items-center justify-center shrink-0">
              <Bot className="w-3.5 h-3.5 text-[var(--app-text)]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[13.5px] font-semibold text-[var(--app-text)] leading-tight truncate">
                AI Token Usage
              </h3>
              <p className="text-[11px] text-[var(--app-text-dim)] truncate mt-0.5">
                Monthly analysis consumption
              </p>
            </div>
          </div>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--app-nested)] text-[var(--app-text-dim)] border border-[var(--app-border)] tabular-nums shrink-0">
            {isUnlimited ? "Unlimited" : "Monthly cap"}
          </span>
        </div>

        <div className="flex items-end justify-between gap-3 mt-3.5">
          <div>
            <span className="text-[24px] font-semibold tracking-tight text-[var(--app-text)] leading-none tabular-nums block">
              {formatTokenCount(usedMonth)}
            </span>
            <p className="text-[11px] text-[var(--app-text-dim)] mt-1.5">
              tokens this month
            </p>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] text-[var(--app-label)]">Last 7 days</span>
            {hasHistory ? (
              <div
                className="flex items-end gap-1 h-[20px]"
                role="img"
                aria-label="Last 7 days token usage chart"
              >
                {history7d.map((d, idx) => {
                  const isToday = idx === history7d.length - 1;
                  const hasTokens = (d.tokens || 0) > 0;
                  const heightPct = hasTokens
                    ? Math.max(20, Math.min(100, Math.round((d.tokens / maxDailyTokens) * 100)))
                    : 12;

                  return (
                    <div
                      key={d.date}
                      style={{ height: `${heightPct}%` }}
                      title={`${d.day} (${d.date}): ${d.tokens.toLocaleString()} tokens`}
                      className={cn(
                        "w-1.5 rounded-[1px] transition-all cursor-default",
                        hasTokens
                          ? isToday
                            ? "bg-[var(--app-text)]"
                            : "bg-zinc-400 hover:bg-[var(--app-text)]"
                          : "bg-[var(--app-nested)]"
                      )}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="flex items-end gap-1 h-[20px]">
                {Array.from({ length: 7 }).map((_, idx) => (
                  <div key={idx} className="w-1.5 h-[3px] rounded-[1px] bg-[var(--app-nested)]" />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--app-border)] pt-3 mt-4">
        <div className="grid grid-cols-3 gap-2">
          <div className="min-w-0">
            <p className="text-[11px] text-[var(--app-label)]">Today</p>
            <p className="text-[12.5px] font-medium text-[var(--app-text)] tabular-nums mt-0.5 truncate">
              {formatTokenCount(usedDay)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-[var(--app-label)]">7-Day</p>
            <p className="text-[12.5px] font-medium text-[var(--app-text)] tabular-nums mt-0.5 truncate">
              {formatTokenCount(history7dTotal)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-[var(--app-label)]">Plan Limit</p>
            <p className="text-[12.5px] font-medium text-[var(--app-text)] mt-0.5 truncate">
              {isUnlimited ? "Unlimited" : formatTokenCount(limit)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Daily Application Quota Card (Section 7) ─── */
interface DailyQuotaCardProps {
  quota: {
    used?: number;
    limit?: number;
    remaining?: number;
    allowed?: boolean;
    plan?: string;
  };
  subscription?: any;
}

export function DailyQuotaCard({ quota, subscription }: DailyQuotaCardProps) {
  const used = Math.max(0, Number(quota?.used || 0));
  const rawLimit = Number(quota?.limit ?? 0);
  const isUnlimited =
    rawLimit >= 99999 ||
    rawLimit === -1 ||
    (rawLimit === 0 && subscription?.plan === "premium");
  const limit = isUnlimited ? 0 : Math.max(0, rawLimit);

  const remaining = isUnlimited
    ? Infinity
    : Math.max(0, quota?.remaining != null ? quota.remaining : limit - used);

  const pct = isUnlimited
    ? 0
    : limit > 0
    ? Math.min(100, Math.round((used / limit) * 100))
    : 0;

  return (
    <div className={cn(card, "p-4 flex flex-col justify-between h-full")}>
      <div>
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-[var(--app-nested)] border border-[var(--app-border)] flex items-center justify-center shrink-0">
              <Zap className="w-3.5 h-3.5 text-[var(--app-text)]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[13.5px] font-semibold text-[var(--app-text)] leading-tight truncate">
                Daily Application Quota
              </h3>
              <p className="text-[11px] text-[var(--app-text-dim)] truncate mt-0.5">
                Submission limit
              </p>
            </div>
          </div>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--app-nested)] text-[var(--app-text-dim)] border border-[var(--app-border)] tabular-nums shrink-0">
            {isUnlimited ? "Unlimited" : `${pct}% used`}
          </span>
        </div>

        <div className="flex items-end justify-between gap-3 mt-3.5">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-[24px] font-semibold tracking-tight text-[var(--app-text)] leading-none tabular-nums">
                {used}
              </span>
              <span className="text-[14px] font-normal text-[var(--app-text-dim)] tabular-nums">
                / {isUnlimited ? "∞" : limit > 0 ? limit : "—"}
              </span>
            </div>
            <p className="text-[11px] text-[var(--app-text-dim)] mt-1.5">
              Applications submitted today
            </p>
          </div>

          <div className="text-right">
            <span className="text-[24px] font-semibold tracking-tight text-[var(--app-text)] leading-none tabular-nums">
              {isUnlimited ? "∞" : remaining}
            </span>
            <p className="text-[11px] text-[var(--app-text-dim)] mt-1.5">remaining</p>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-2.5 border-t border-[var(--app-border)]">
        <div className="w-full bg-[var(--app-nested)] h-1.5 rounded-full overflow-hidden mb-2.5">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              pct >= 90 ? "bg-red-500" : "bg-[var(--chart-ink)]"
            )}
            style={{ width: isUnlimited ? "100%" : `${pct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-[var(--app-label)]">
          <span>Daily limit: {isUnlimited ? "Unlimited" : limit}</span>
          <span>Resets at 00:00 UTC</span>
        </div>
      </div>
    </div>
  );
}

/* ─── Job-Search Activity Card (Section 8) ─── */
interface StreakDay {
  date: string;
  day: string;
  full_day: string;
  count: number;
  has_activity: boolean;
  is_today: boolean;
}

export interface StreakResponse {
  streak: number;
  active_today: boolean;
  days: StreakDay[];
  total_7d_actions: number;
  active_days_count: number;
  message: string;
}

export function JobSearchActivityCard({ data }: { data?: StreakResponse | null }) {
  const streak = data?.streak ?? 0;
  const activeToday = Boolean(data?.active_today);
  const days = data?.days ?? [];
  const totalActions = data?.total_7d_actions ?? 0;
  const activeDaysCount = data?.active_days_count ?? 0;

  return (
    <div className={cn(card, "p-4 flex flex-col justify-between h-full")}>
      <div>
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-[var(--app-nested)] border border-[var(--app-border)] flex items-center justify-center shrink-0">
              <Activity className="w-3.5 h-3.5 text-[var(--app-text)]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[13.5px] font-semibold text-[var(--app-text)] leading-tight truncate">
                Search Activity
              </h3>
              <p className="text-[11px] text-[var(--app-text-dim)] truncate mt-0.5">
                Weekly progress & consistency
              </p>
            </div>
          </div>
          <span
            className={cn(
              "text-[11px] font-medium px-2 py-0.5 rounded-full border tabular-nums shrink-0",
              activeToday || streak > 0
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                : "bg-[var(--app-nested)] text-[var(--app-label)] border-[var(--app-border)]"
            )}
          >
            {activeToday || streak > 0 ? "Active" : "Inactive"}
          </span>
        </div>

        <div className="flex items-end justify-between gap-3 mt-3.5">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-[24px] font-semibold tracking-tight text-[var(--app-text)] leading-none tabular-nums">
                {streak}
              </span>
              <span className="text-[13px] font-normal text-[var(--app-text-dim)]">
                {streak === 1 ? "day streak" : "days streak"}
              </span>
            </div>
            <p className="text-[11px] text-[var(--app-text-dim)] mt-1.5">
              Active job search momentum
            </p>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] text-[var(--app-label)]">Last 7 days</span>
            <div
              className="flex items-center gap-1.5 h-[20px]"
              role="group"
              aria-label="7-day activity indicators"
            >
              {days.length > 0 ? (
                days.map((d) => (
                  <div
                    key={d.date}
                    title={`${d.full_day} (${d.date}): ${d.count} action${
                      d.count === 1 ? "" : "s"
                    }`}
                    className={cn(
                      "w-2.5 h-2.5 rounded-[2px] transition-all cursor-default",
                      d.has_activity ? "bg-[var(--app-text)]" : "bg-[var(--app-nested)]"
                    )}
                  />
                ))
              ) : (
                Array.from({ length: 7 }).map((_, idx) => (
                  <div key={idx} className="w-2.5 h-2.5 rounded-[2px] bg-[var(--app-nested)]" />
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--app-border)] pt-3 mt-4">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-[11px] text-[var(--app-label)]">Active Days</p>
            <p className="text-[12.5px] font-medium text-[var(--app-text)] tabular-nums mt-0.5 truncate">
              {activeDaysCount} of 7
            </p>
          </div>

          <div className="min-w-0 text-right">
            <p className="text-[11px] text-[var(--app-label)]">Total Actions</p>
            <p className="text-[12.5px] font-medium text-[var(--app-text)] tabular-nums mt-0.5 truncate">
              {totalActions}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Recent Applications Table (Section 9) ─── */
export type AppRow = {
  id: string;
  status: string;
  applied_at?: string | null;
  created_at?: string | null;
  job_title_snapshot?: string | null;
  company_snapshot?: string | null;
  job?: { title?: string; company_name?: string; source?: string } | null;
};

export function RecentApplications({
  rows,
  loading,
}: {
  rows: AppRow[];
  loading?: boolean;
}) {
  return (
    <section className={cn(card, "overflow-hidden")}>
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--app-border)]">
        <div>
          <h3 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight">
            Recent Applications
          </h3>
          <p className="text-[11px] text-[var(--app-text-dim)] mt-0.5">
            Latest positions submitted and tracked
          </p>
        </div>
        <Link
          href="/applications"
          className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--app-text-dim)] hover:text-[var(--app-text)] transition-colors"
        >
          View all <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="space-y-2 p-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-10 rounded-md bg-[var(--app-nested)] animate-pulse" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-[13px] text-[var(--app-text-dim)]">
            No applications submitted yet. Browse jobs and deploy them via the agent.
          </p>
          <Link
            href="/jobs"
            className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--app-text)] underline underline-offset-2"
          >
            Find matching jobs <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-[var(--app-border)] text-left text-[11px] uppercase tracking-wider text-[var(--app-label)] bg-[var(--app-inset)]/50">
                <th className="px-5 py-2.5 font-medium">Role & Company</th>
                <th className="px-3 py-2.5 font-medium max-sm:hidden">Source</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-5 py-2.5 font-medium text-right max-sm:hidden">Updated</th>
                <th className="px-3 py-2.5 font-medium text-right w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--app-border)]">
              {rows.map((a) => {
                const title = a.job_title_snapshot || a.job?.title || "Untitled role";
                const company = a.company_snapshot || a.job?.company_name || "";
                return (
                  <tr
                    key={a.id}
                    className="hover:bg-[var(--app-hover)] transition-colors group"
                  >
                    <td className="px-5 py-3">
                      <Link href={`/applications?focus=${a.id}`} className="block min-w-0">
                        <span className="block truncate font-medium text-[var(--app-text)] group-hover:underline">
                          {title}
                        </span>
                        {company && (
                          <span className="block truncate text-[11.5px] text-[var(--app-text-dim)] mt-0.5">
                            {company}
                          </span>
                        )}
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-[var(--app-text-dim)] max-sm:hidden">
                      {sourceLabel(a.job?.source)}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium",
                          getStatusClass(a.status)
                        )}
                      >
                        {getStatusLabel(a.status)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right text-[var(--app-label)] tabular-nums max-sm:hidden text-[12px]">
                      {timeAgo(a.applied_at || a.created_at)}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <Link
                        href={`/applications?focus=${a.id}`}
                        className="p-1 rounded text-[var(--app-label)] hover:text-[var(--app-text)] inline-block"
                        title="View application details"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ─── Backwards Compatibility Stubs ───
 * These empty or deprecated components prevent any external test or tool from failing
 * while removing their presentation from the actual user dashboard.
 */
export type Insight = {
  id: string;
  type: string;
  title: string;
  description?: string;
  count?: number;
  action_label?: string;
  action_url?: string;
};

export function NextActions({
  items,
  loading,
}: {
  items?: Insight[];
  loading?: boolean;
}) {
  return null;
}

export function RankedCard({
  title,
  rows,
  format,
  empty,
  loading,
}: {
  title?: string;
  rows?: any[];
  format?: any;
  empty?: string;
  loading?: boolean;
}) {
  return null;
}

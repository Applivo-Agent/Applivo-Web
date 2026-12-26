"use client";
import React, { useId, useState } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

/** Palette tuned for dark surfaces: vibrant yet restrained, elegant and accessible. */
export const KIT = {
  palette: ["var(--cc-818cf8)", "var(--cc-38bdf8)", "var(--cc-34d399)", "var(--cc-fb923c)", "var(--cc-f472b6)", "var(--cc-fbbf24)", "var(--cc-a78bfa)", "var(--cc-94a3b8)"],
  good: "var(--cc-34d399)", bad: "var(--cc-f87171)", warn: "var(--cc-fbbf24)", info: "var(--cc-38bdf8)", violet: "var(--cc-818cf8)", orange: "var(--cc-fb923c)", cyan: "var(--cc-22d3ee)", muted: "var(--chart-axis)",
  grid: "var(--chart-grid)", axis: "var(--chart-axis)", cursor: "var(--chart-cursor)",
};
export const colorAt = (i: number) => KIT.palette[i % KIT.palette.length];

export interface Series {
  key: string;
  name: string;
  color: string;
  stackId?: string;
  total?: string;
  dashed?: boolean;
  /** Marks the previous-period overlay of another series (`compareOf` = that series' key). Only these pairs get a tooltip difference. */
  compareOf?: string;
}

// ── Delta badge ────────────────────────────────────────────────────────────────────────
export function Delta({
  pct,
  invert,
  label,
  value,
}: {
  pct?: number | null;
  invert?: boolean;
  label?: string;
  value?: React.ReactNode;
}) {
  if (pct == null && value == null) return null;
  const flat = pct != null && Math.abs(pct) < 0.05;
  const good = pct != null ? (invert ? pct <= 0 : pct >= 0) : true;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 h-[19px] px-1.5 rounded-md text-[11px] font-medium tabular-nums",
        flat
          ? "bg-zinc-800 text-zinc-400 border border-zinc-700/50"
          : good
          ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
          : "bg-rose-500/10 text-rose-300 border border-rose-500/20"
      )}
      title="Change versus the comparable previous period"
    >
      {flat ? "•" : pct != null && pct > 0 ? "▲" : pct != null && pct < 0 ? "▼" : ""}
      {value != null ? value : pct != null ? `${Math.abs(pct) > 999 ? ">999" : Math.abs(pct).toFixed(1)}%` : ""}
      {label ? ` ${label}` : ""}
    </span>
  );
}

// ── Chart Loading Skeleton ─────────────────────────────────────────────────────────────
export function ChartLoadingSkeleton({ height = 176 }: { height?: number }) {
  return (
    <div className="w-full flex flex-col justify-between p-2 animate-pulse" style={{ height }}>
      <div className="space-y-1.5">
        <div className="h-3 w-28 bg-white/[0.04] rounded" />
        <div className="h-5 w-24 bg-white/[0.06] rounded" />
      </div>
      <div className="space-y-3 w-full py-2">
        <div className="h-px w-full bg-white/[0.03]" />
        <div className="h-px w-full bg-white/[0.03]" />
        <div className="h-px w-full bg-white/[0.03]" />
      </div>
      <div className="flex justify-between pt-1">
        <div className="h-2 w-8 bg-white/[0.03] rounded" />
        <div className="h-2 w-8 bg-white/[0.03] rounded" />
        <div className="h-2 w-8 bg-white/[0.03] rounded" />
        <div className="h-2 w-8 bg-white/[0.03] rounded" />
      </div>
    </div>
  );
}

// ── Chart Empty State ──────────────────────────────────────────────────────────────────
export function ChartEmptyState({
  message = "No data for this selection",
  subtext,
  height = 176,
}: {
  message?: string;
  subtext?: string;
  height?: number;
}) {
  return (
    <div
      className="w-full flex flex-col items-center justify-center text-center px-4"
      style={{ height }}
    >
      <div className="h-8 w-8 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-zinc-500 mb-2">
        <BarChart3 className="h-3.5 w-3.5" strokeWidth={1.75} />
      </div>
      <p className="text-[11px] font-medium text-zinc-400">{message}</p>
      {subtext && <p className="text-[11px] text-zinc-500 mt-0.5 max-w-xs">{subtext}</p>}
    </div>
  );
}

export interface ChartPanelProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  value?: React.ReactNode;
  valueLabel?: string;
  delta?: number | null;
  deltaLabel?: string;
  comparisonValue?: React.ReactNode;
  comparisonLabel?: string;
  invertDelta?: boolean;
  stats?: { label: string; value: React.ReactNode }[];
  series?: Series[];
  height?: number;
  loading?: boolean;
  empty?: boolean;
  emptyText?: string;
  /** A failed request is shown as an error, never as zero data. */
  error?: string | null;
  onRetry?: () => void;
  footer?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
  /** The content is ordinary HTML (a bar list), not a chart: draw it without the chart frame, which gives it no width. */
  plain?: boolean;
  children: React.ReactElement | ((hidden: Set<string>) => React.ReactElement);
}

/** Card with a refined headline number, period delta, quick stats, the chart, and a clickable legend that toggles series. */
export function ChartPanel({
  title,
  subtitle,
  icon,
  value,
  valueLabel,
  delta,
  deltaLabel,
  comparisonValue,
  comparisonLabel,
  invertDelta,
  stats,
  series,
  height = 176,
  loading,
  empty,
  emptyText,
  error,
  onRetry,
  footer,
  right,
  className,
  children,
  plain,
}: ChartPanelProps) {
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const toggle = (k: string) =>
    setHidden((h) => {
      const n = new Set(h);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  return (
    <section
      className={cn(
        "rounded-2xl border border-[var(--app-border,rgba(255,255,255,0.08))] bg-[var(--app-card)] p-4 min-w-0 transition-all hover:border-white/15 shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset]",
        className
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {icon && <span className="shrink-0 text-zinc-400">{icon}</span>}
          <div className="min-w-0">
            <h3 className="text-[13px] font-semibold text-white truncate">{title}</h3>
            {subtitle && <p className="text-[11px] text-zinc-400 truncate mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {right}
      </header>

      {(value != null || comparisonValue != null || (stats && stats.length > 0)) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1">
          {value != null && (
            <div className="space-y-0.5">
              {valueLabel && (
                <span className="text-[11px] font-normal text-zinc-400 block leading-tight">
                  {valueLabel}
                </span>
              )}
              <div className="flex items-center gap-2">
                <span className="text-[14px] leading-none font-semibold text-white tabular-nums">
                  {value}
                </span>
                {delta != null && !comparisonValue && (
                  <Delta pct={delta} invert={invertDelta} label={deltaLabel} />
                )}
              </div>
            </div>
          )}

          {comparisonValue != null && (
            <>
              <div className="h-6 w-px bg-white/[0.08] hidden sm:block" />
              <div className="space-y-0.5">
                <span className="text-[11px] font-normal text-zinc-400 block leading-tight">
                  {comparisonLabel ?? "Vs Previous"}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[14px] leading-none font-medium text-zinc-300 tabular-nums">
                    {comparisonValue}
                  </span>
                  {delta != null && <Delta pct={delta} invert={invertDelta} label={deltaLabel} />}
                </div>
              </div>
            </>
          )}

          {stats && stats.length > 0 && (
            <div className="flex items-center gap-3 text-[11px] text-zinc-400 ml-auto">
              {stats.map((s) => (
                <div key={s.label} className="flex items-center gap-1.5">
                  <span className="text-zinc-500">{s.label}</span>
                  <span className="text-zinc-300 font-medium tabular-nums">{s.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-3 w-full" style={{ height }} role="img" aria-label={`${title}${typeof value === "string" || typeof value === "number" ? `: ${value}` : ""}${subtitle ? `. ${subtitle}` : ""}`}>
        {loading ? (
          <ChartLoadingSkeleton height={height} />
        ) : error ? (
          <div className="h-full flex flex-col items-center justify-center text-center gap-2 px-6" role="alert">
            <p className="text-[11px] text-rose-300">Could not load this chart</p>
            <p className="text-[11px] text-zinc-500 max-w-xs truncate">{error}</p>
            {onRetry && <button type="button" onClick={onRetry} className="app-btn">Retry</button>}
          </div>
        ) : empty ? (
          <ChartEmptyState message={emptyText ?? "No data for this selection"} height={height} />
        ) : plain ? (
          (typeof children === "function" ? children(hidden) : children)
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {typeof children === "function" ? children(hidden) : children}
          </ResponsiveContainer>
        )}
      </div>

      {series && series.length > 0 && !empty && !loading && !error && (
        <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 pt-1 border-t border-white/[0.03]">
          {series.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => toggle(s.key)}
              aria-pressed={!hidden.has(s.key)}
              className={cn(
                "inline-flex items-center gap-1.5 text-[11px] transition-opacity",
                hidden.has(s.key) ? "opacity-35" : "opacity-100"
              )}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: s.color }}
              />
              <span className={cn("text-zinc-400 hover:text-zinc-200", hidden.has(s.key) && "line-through")}>
                {s.name}
              </span>
              {s.total && <span className="text-zinc-500 tabular-nums">{s.total}</span>}
            </button>
          ))}
        </div>
      )}

      {footer && <div className="mt-2 text-[11px] text-zinc-500">{footer}</div>}
    </section>
  );
}

// ── axes + tooltip ─────────────────────────────────────────────────────────────────────
export function chartAxes(o: {
  xKey?: string;
  xFmt?: (v: string) => string;
  yFmt?: (n: number) => string;
  yWidth?: number;
  yTicks?: number;
  yDomain?: [number | string, number | string];
}) {
  return [
    <CartesianGrid
      key="grid"
      stroke="var(--chart-grid)"
      strokeDasharray="3 4"
      vertical={false}
    />,
    <XAxis
      key="x"
      dataKey={o.xKey ?? "bucket"}
      tickFormatter={o.xFmt}
      stroke="var(--chart-axis)"
      fontSize={11}
      tickLine={false}
      axisLine={false}
      minTickGap={28}
      tickMargin={6}
    />,
    <YAxis
      key="y"
      tickFormatter={o.yFmt}
      stroke="var(--chart-axis)"
      fontSize={11}
      tickLine={false}
      axisLine={false}
      width={o.yWidth ?? 44}
      tickCount={o.yTicks ?? 4}
      domain={o.yDomain}
      allowDecimals={!o.yFmt || o.yFmt(0.4) !== o.yFmt(0)}      // whole things (people, applications) get whole steps, not "1, 1, 0, 0"
    />,
  ];
}

interface TipProps {
  active?: boolean;
  payload?: { name?: string; value?: unknown; color?: string; dataKey?: string | number; fill?: string }[];
  label?: string | number;
}

function KitTooltip({
  active,
  payload,
  label,
  labelFmt,
  valueFmt,
  total,
  compare,
}: TipProps & {
  labelFmt?: (l: string) => string;
  valueFmt: (v: number, name?: string) => string;
  total?: boolean;
  /** current series key → previous-period series key. A difference is shown only for these pairs. */
  compare?: Record<string, string>;
}) {
  if (!active || !payload?.length) return null;
  const rows = payload.filter((p) => p.value != null);
  const byKey = new Map(rows.map((p) => [String(p.dataKey), p]));
  const pairs = Object.entries(compare ?? {})
    .map(([cur, prev]) => ({ cur: byKey.get(cur), prev: byKey.get(prev) }))
    .filter((x) => x.cur && x.prev && typeof x.cur.value === "number" && typeof x.prev.value === "number");
  const sum = rows.filter((p) => !Object.values(compare ?? {}).includes(String(p.dataKey))).reduce((a, p) => a + (typeof p.value === "number" ? p.value : 0), 0);

  return (
    <div className="rounded-xl border border-white/[0.12] bg-[var(--app-card)]/95 px-3.5 py-2.5 shadow-2xl backdrop-blur-md min-w-[160px]">
      <div className="text-[11px] font-medium text-zinc-400 mb-1.5 pb-1 border-b border-white/[0.04]">
        {labelFmt ? labelFmt(String(label)) : String(label)}
      </div>
      <div className="space-y-1.5">
        {rows.map((p, i) => (
          <div key={i} className="flex items-center justify-between gap-4 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-zinc-300 min-w-0">
              <span className="w-1 h-3 rounded-full shrink-0" style={{ background: p.color ?? p.fill }} />
              <span className="truncate max-w-[135px]">{p.name}</span>
            </span>
            <span className="text-white tabular-nums font-semibold">{valueFmt(Number(p.value), p.name)}</span>
          </div>
        ))}

        {pairs.map(({ cur, prev }, i) => {
          const diff = Number(cur!.value) - Number(prev!.value);
          const pct = Number(prev!.value) !== 0 ? (diff / Math.abs(Number(prev!.value))) * 100 : null;
          return diff === 0 ? null : (
            <div key={`d${i}`} className="pt-1.5 mt-1 border-t border-white/[0.08] flex items-center justify-between">
              <span className="text-[11px] text-zinc-500 font-medium">Vs previous</span>
              <span className={cn("inline-flex items-center gap-1 text-[11px] font-semibold px-1.5 py-0.5 rounded border",
                diff > 0 ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" : "text-rose-400 bg-rose-500/10 border-rose-500/20")}>
                {diff > 0 ? "▲ +" : "▼ -"}{valueFmt(Math.abs(diff))}{pct != null ? ` (${pct > 0 ? "+" : ""}${pct.toFixed(1)}%)` : ""}
              </span>
            </div>
          );
        })}

        {total && rows.length > 1 && pairs.length === 0 && (
          <div className="flex justify-between gap-4 text-[11px] pt-1.5 mt-1 border-t border-white/[0.08]">
            <span className="text-zinc-400 font-medium">Total</span>
            <span className="text-white tabular-nums font-semibold">{valueFmt(sum)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function chartTooltip(o: {
  labelFmt?: (l: string) => string;
  valueFmt: (v: number, name?: string) => string;
  total?: boolean;
  compare?: Record<string, string>;
}) {
  return (
    <Tooltip
      key="tip"
      cursor={{ stroke: "var(--chart-cursor)", strokeDasharray: "2 3", strokeWidth: 1 }}
      content={<KitTooltip labelFmt={o.labelFmt} valueFmt={o.valueFmt} total={o.total} compare={o.compare} />}
    />
  );
}

// ── ready-made time-series charts ──────────────────────────────────────────────────────
interface TimeProps {
  data: Record<string, unknown>[];
  series: Series[];
  hidden?: Set<string>;
  xKey?: string;
  xFmt?: (v: string) => string;
  labelFmt?: (v: string) => string;
  yFmt?: (n: number) => string;
  valueFmt: (v: number, name?: string) => string;
  yWidth?: number;
  yDomain?: [number | string, number | string];
  stacked?: boolean;
  total?: boolean;
  peak?: boolean;
  /** current series key → previous-period series key (draw the previous one with `dashed` + `compareOf`). */
  compare?: Record<string, string>;
}

const vis = (series: Series[], hidden?: Set<string>) => series.filter((s) => !hidden?.has(s.key));
const margin = { left: 0, right: 6, top: 6, bottom: 0 };

function peakOf(data: Record<string, unknown>[], key: string, xKey: string) {
  let best: { x: string; y: number } | null = null;
  for (const d of data) {
    const y = Number(d[key]);
    if (Number.isFinite(y) && (!best || y > best.y)) best = { x: String(d[xKey]), y };
  }
  return best && best.y > 0 ? best : null;
}

/** A line needs two neighbouring values to draw anything, so a value on its own gets a dot; without it the chart looks empty. */
export function loneDots(data: Record<string, unknown>[], key: string, color: string, connected: boolean) {
  const has = (i: number) => data[i]?.[key] != null && Number.isFinite(Number(data[i][key]));
  const values = data.filter((_, i) => has(i)).length;
  const lone = (i: number) => has(i) && (connected ? values === 1 : !has(i - 1) && !has(i + 1));
  if (!data.some((_, i) => lone(i))) return false;
  const Dot = ({ cx, cy, index = -1 }: { cx?: number; cy?: number; index?: number }) =>
    lone(index) ? <circle key={index} cx={cx} cy={cy} r={3} fill={color} /> : <g key={index} />;
  return Dot;
}

export function TimeArea(p: TimeProps) {
  const id = useId().replace(/:/g, "");
  const xKey = p.xKey ?? "bucket";
  const shown = vis(p.series, p.hidden);
  const pk = p.peak !== false && shown[0] ? peakOf(p.data, shown[0].key, xKey) : null;

  return (
    <AreaChart data={p.data} margin={margin}>
      <defs>
        {p.series.map((s) => (
          <linearGradient key={s.key} id={`${id}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={s.color} stopOpacity={p.stacked ? 0.45 : 0.28} />
            <stop offset="50%" stopColor={s.color} stopOpacity={p.stacked ? 0.14 : 0.07} />
            <stop offset="100%" stopColor={s.color} stopOpacity={0.0} />
          </linearGradient>
        ))}
      </defs>
      {chartAxes({ xKey, xFmt: p.xFmt, yFmt: p.yFmt, yWidth: p.yWidth, yDomain: p.yDomain })}
      {chartTooltip({ labelFmt: p.labelFmt, valueFmt: p.valueFmt, total: p.total, compare: p.compare })}
      {shown.map((s) => (
        <Area
          key={s.key}
          type="monotone"
          dataKey={s.key}
          name={s.name}
          stroke={s.color}
          strokeWidth={s.compareOf ? 1.5 : 2}
          strokeOpacity={s.compareOf ? 0.75 : 1}
          strokeDasharray={s.dashed ? "4 4" : undefined}
          fill={s.compareOf ? "none" : `url(#${id}-${s.key})`}
          stackId={p.stacked ? (s.stackId ?? "a") : undefined}
          dot={loneDots(p.data, s.key, s.color, false)}
          activeDot={{ r: 4.5, stroke: "var(--chart-dot-stroke)", strokeWidth: 2.5, fill: s.color }}
          isAnimationActive={false}
        />
      ))}
      {pk && (
        <ReferenceDot
          x={pk.x}
          y={pk.y}
          r={3.5}
          fill={shown[0].color}
          stroke="var(--chart-dot-stroke)"
          strokeWidth={2}
          ifOverflow="extendDomain"
        />
      )}
    </AreaChart>
  );
}

export function TimeLines(p: TimeProps & { connectNulls?: boolean }) {
  const xKey = p.xKey ?? "bucket";
  const shown = vis(p.series, p.hidden);
  const pk = p.peak && shown[0] ? peakOf(p.data, shown[0].key, xKey) : null;

  return (
    <LineChart data={p.data} margin={margin}>
      {chartAxes({ xKey, xFmt: p.xFmt, yFmt: p.yFmt, yWidth: p.yWidth, yDomain: p.yDomain })}
      {chartTooltip({ labelFmt: p.labelFmt, valueFmt: p.valueFmt, total: p.total, compare: p.compare })}
      {shown.map((s) => (
        <Line
          key={s.key}
          type="monotone"
          dataKey={s.key}
          name={s.name}
          stroke={s.color}
          strokeWidth={s.compareOf ? 1.5 : 2}
          strokeOpacity={s.compareOf ? 0.75 : 1}
          strokeDasharray={s.dashed ? "4 4" : undefined}
          dot={loneDots(p.data, s.key, s.color, p.connectNulls ?? true)}
          connectNulls={p.connectNulls ?? true}
          activeDot={{ r: 4.5, stroke: "var(--chart-dot-stroke)", strokeWidth: 2.5, fill: s.color }}
          isAnimationActive={false}
        />
      ))}
      {pk && (
        <ReferenceDot
          x={pk.x}
          y={pk.y}
          r={3.5}
          fill={shown[0].color}
          stroke="var(--chart-dot-stroke)"
          strokeWidth={2}
          ifOverflow="extendDomain"
        />
      )}
    </LineChart>
  );
}

export function TimeBars(p: TimeProps) {
  const id = useId().replace(/:/g, "");
  const xKey = p.xKey ?? "bucket";
  const shown = vis(p.series, p.hidden);

  return (
    <BarChart data={p.data} margin={margin} barCategoryGap="24%">
      <defs>
        {p.series.map((s) => (
          <linearGradient key={s.key} id={`${id}-bar-${s.key}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={s.color} stopOpacity={0.95} />
            <stop offset="100%" stopColor={s.color} stopOpacity={0.4} />
          </linearGradient>
        ))}
      </defs>
      {chartAxes({ xKey, xFmt: p.xFmt, yFmt: p.yFmt, yWidth: p.yWidth, yDomain: p.yDomain })}
      <Tooltip
        key="tip"
        cursor={{ fill: "var(--chart-bar-cursor)", radius: 4 }}
        content={<KitTooltip labelFmt={p.labelFmt} valueFmt={p.valueFmt} total={p.total ?? p.stacked} compare={p.compare} />}
      />
      {shown.map((s, i) => (
        <Bar
          key={s.key}
          dataKey={s.key}
          name={s.name}
          fill={`url(#${id}-bar-${s.key})`}
          stroke={s.color}
          strokeWidth={0.5}
          strokeOpacity={0.4}
          stackId={p.stacked ? (s.stackId ?? "a") : undefined}
          maxBarSize={20}
          radius={p.stacked ? (i === shown.length - 1 ? [4, 4, 0, 0] : 0) : [5, 5, 0, 0]}
          isAnimationActive={false}
        />
      ))}
    </BarChart>
  );
}

// ── Reusable BarList (Horizontal Categorical Breakdown) ─────────────────────────────────
export function BarList({
  rows,
  color = KIT.info,
  fmt = (n: number) => n.toLocaleString(),
  className,
}: {
  rows: { label: string; value: number; sub?: string; color?: string }[];
  color?: string;
  fmt?: (n: number) => string;
  className?: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className={cn("space-y-2.5", className)}>
      {rows.map((r) => {
        const barColor = r.color ?? color;
        const pct = Math.max(2, Math.min(100, (r.value / max) * 100));
        return (
          <li key={r.label} className="group">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-zinc-300 group-hover:text-white transition-colors truncate">
                {r.label}
              </span>
              <span className="tabular-nums font-semibold text-white ml-2 flex items-center gap-1.5 shrink-0">
                {fmt(r.value)}
                {r.sub && (
                  <span className="text-[11px] font-normal text-zinc-500">
                    {r.sub}
                  </span>
                )}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-white/[0.05] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, ${barColor}cc, ${barColor})`,
                  boxShadow: `0 0 8px color-mix(in srgb, ${barColor} 20%, transparent)`,
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// ── small helpers ──────────────────────────────────────────────────────────────────────
export function stat(values: number[]) {
  const nums = values.filter((v) => Number.isFinite(v));
  const total = nums.reduce((a, b) => a + b, 0);
  return { total, avg: nums.length ? total / nums.length : 0, peak: nums.length ? Math.max(...nums) : 0, count: nums.length };
}

/** Wide rows (one per bucket×key) → one row per bucket with a column per key; the top N keys are kept, the rest become "Other". */
export function pivotSeries<T extends { bucket: string; key?: string }>(points: T[], value: (p: T) => number, topN = 6) {
  const totals = new Map<string, number>();
  points.forEach((p) => p.key && totals.set(p.key, (totals.get(p.key) ?? 0) + value(p)));
  const keys = [...totals.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const shown = keys.slice(0, topN), hasOther = keys.length > topN;
  const rows = new Map<string, Record<string, number | string>>();
  points.forEach((p) => {
    const row = rows.get(p.bucket) ?? { bucket: p.bucket };
    const k = p.key && shown.includes(p.key) ? p.key : "Other";
    row[k] = ((row[k] as number) ?? 0) + value(p);
    rows.set(p.bucket, row);
  });
  const names = hasOther ? [...shown, "Other"] : shown;
  return { rows: [...rows.values()].sort((a, b) => String(a.bucket).localeCompare(String(b.bucket))), keys: names, totals };
}

"use client";
import React, { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Info } from "lucide-react";
import { api } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { apiParams, fmtCompact, fmtInt, fmtUsd, logsHref, type Filters } from "./shared";

type Metric = "spend" | "requests" | "tokens";
interface Day {
  date: string; status: "ok" | "partial" | "no_data";
  requests: number | null; successful_requests: number | null; failed_requests: number | null; attempts: number | null;
  tokens_total: number | null; tokens_in: number | null; tokens_out: number | null; tokens_cached: number | null;
  spend_usd: number | null; reported_cost_usd: number | null; estimated_only_cost_usd: number | null; unpriced_attempts: number | null;
}
interface Summary { total: number; available_days: number; active_days: number; avg_per_day: number | null; avg_per_week: number | null; longest_streak_days: number; peak: { date: string; value: number } | null }
interface Res { timezone: string; data_since: string | null; days: Day[]; summary: Record<Metric, Summary>; definitions: Record<string, string> }

const FIELD: Record<Metric, keyof Day> = { spend: "spend_usd", requests: "requests", tokens: "tokens_total" };
const LABEL: Record<Metric, string> = { spend: "Spend", requests: "Requests", tokens: "Tokens" };
const LEVEL_COLORS = ["var(--heat-0)", "var(--heat-1)", "var(--heat-2)", "var(--heat-3)", "var(--heat-4)"];   // blue ramp, theme tokens
const WEEKDAYS: [number, string][] = [[0, "M"], [2, "W"], [4, "F"]];

const fmtValue = (m: Metric, v: number | null | undefined) => (v == null ? "—" : m === "spend" ? fmtUsd(v) : m === "requests" ? fmtInt(Math.round(v)) : fmtCompact(v));
const dateLong = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString([], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Intensity 0..4. Few active days: linear against the maximum. Otherwise quartiles of the active days (stable per range). */
export function levelFor(value: number, positives: number[]): number {
  if (!(value > 0)) return 0;
  const sorted = [...positives].sort((a, b) => a - b);
  if (sorted.length < 8) return Math.max(1, Math.ceil((4 * value) / sorted[sorted.length - 1]));
  const q = (p: number) => sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)];
  const [q1, q2, q3] = [q(0.25), q(0.5), q(0.75)];
  return value <= q1 ? 1 : value <= q2 ? 2 : value <= q3 ? 3 : 4;
}

export function ActivityHeatmap({ filters }: { filters: Filters }) {
  const router = useRouter();
  const [metric, setMetric] = useState<Metric>("spend");
  const [showHelp, setShowHelp] = useState(false);
  const [hover, setHover] = useState<{ i: number; x: number; y: number; w: number } | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const lastPointer = useRef<string>("mouse");

  // The heatmap always shows ~12 months; it follows the provider / model / endpoint / outcome / routing / traffic filters, not the page's date range.
  const params = { ...apiParams({ ...filters, range: "7", since: "", until: "" }), days: 365, since: undefined, until: undefined };
  const q = useQuery({
    queryKey: ["ai-activity", { ...filters, range: "7", since: "", until: "", compare: false }],
    queryFn: () => api.get<Res>("/admin/ai/analytics/daily-activity", { params }).then((r) => r.data),
    staleTime: 60_000,
  });
  const d = q.data;
  const field = FIELD[metric];

  const model = useMemo(() => {
    if (!d || d.days.length === 0) return null;
    const lead = (new Date(`${d.days[0].date}T00:00:00Z`).getUTCDay() + 6) % 7;       // Monday-first rows
    const positives = d.days.filter((x) => x.status !== "no_data" && Number(x[field]) > 0).map((x) => Number(x[field]));
    const cells = d.days.map((day, i) => ({ day, col: Math.floor((lead + i) / 7), row: (lead + i) % 7, level: day.status === "no_data" ? -1 : levelFor(Number(day[field] ?? 0), positives) }));
    const cols = Math.floor((lead + d.days.length - 1) / 7) + 1;
    const months: { col: number; label: string }[] = [];
    let lastMonth = "";
    for (let c = 0; c < cols; c++) {
      const first = cells.find((x) => x.col === c);
      const hit = cells.find((x) => x.col === c && Number(x.day.date.slice(8)) <= 7);
      const key = (hit ?? first)?.day.date.slice(0, 7);
      if (hit && key && key !== lastMonth && (c > 0 || Number(hit.day.date.slice(8)) === 1 || cols < 8)) {
        months.push({ col: c, label: new Date(`${hit.day.date}T00:00:00Z`).toLocaleDateString([], { month: "short", timeZone: "UTC" }) });
        lastMonth = key;
      }
    }
    return { cells, cols, months, positives };
  }, [d, field]);

  const go = (date: string) => router.push(logsHref({ ...filters, range: "custom", since: date, until: date, compare: false }));
  const showTip = (i: number, el: HTMLElement) => {
    const w = wrap.current?.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (w) setHover({ i, x: r.left - w.left + r.width / 2, y: r.top - w.top, w: w.width });
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (!model) return;
    const n = model.cells.length, cur = active ?? n - 1;
    const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key as "ArrowLeft"];
    if (step !== undefined) {
      e.preventDefault();
      const next = Math.max(0, Math.min(n - 1, cur + step));
      setActive(next);
      const el = wrap.current?.querySelector<HTMLElement>(`[data-i="${next}"]`);
      if (el) showTip(next, el);
    } else if (e.key === "Enter" && active != null) go(model.cells[active].day.date);
    else if (e.key === "Escape") { setActive(null); setHover(null); }
  };

  const sum = d?.summary[metric];
  const metrics: [string, string][] = sum ? [
    ["Longest streak", `${sum.longest_streak_days} day${sum.longest_streak_days === 1 ? "" : "s"}`],
    ["Avg / day", fmtValue(metric, sum.avg_per_day)],
    ["Avg / week", fmtValue(metric, sum.avg_per_week)],
    ["Total", fmtValue(metric, sum.total)],
  ] : [];
  const tip = hover && model ? model.cells[hover.i].day : null;
  const noLedger = !!d && d.data_since == null;
  const idle = !!d && !noLedger && (sum?.total ?? 0) === 0;

  return (
    <section className="rounded-xl border border-[var(--app-border,rgba(255,255,255,0.08))] bg-[var(--app-card)] px-3.5 py-3 min-w-0" aria-label="AI activity calendar">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="text-[13px] font-semibold text-white">Activity</h3>
          <button type="button" aria-expanded={showHelp} aria-label="How these numbers are calculated" onClick={() => setShowHelp((v) => !v)} className="text-zinc-500 hover:text-zinc-200">
            <Info className="h-3.5 w-3.5" />
          </button>
        </div>
        <label className="sr-only" htmlFor="activity-metric">Metric</label>
        <select id="activity-metric" value={metric} onChange={(e) => setMetric(e.target.value as Metric)}
          className="h-7 rounded-md bg-transparent border border-[var(--app-border)] px-2 text-[12px] text-zinc-300 outline-none focus:border-white/30">
          {(Object.keys(LABEL) as Metric[]).map((m) => <option key={m} value={m}>{LABEL[m]}</option>)}
        </select>
      </header>

      {showHelp && d && (
        <ul className="mt-2 rounded-lg bg-white/[0.03] border border-white/[0.06] p-2.5 text-[11px] text-zinc-400 space-y-1">
          {Object.entries(d.definitions).map(([k, v]) => <li key={k}><span className="text-zinc-300">{k.replace(/_/g, " ")}:</span> {v}</li>)}
          <li><span className="text-zinc-300">intensity:</span> quartiles of the active days in this range (linear against the maximum when there are fewer than 8). Times are {d.timezone}.</li>
        </ul>
      )}

      {q.isError ? (
        <div className="py-10 text-center" role="alert">
          <p className="text-[12px] text-rose-300">Could not load activity</p>
          <p className="text-[11px] text-zinc-500 mt-0.5">{getErrorMessage(q.error, "The request failed")}</p>
          <button type="button" onClick={() => q.refetch()} className="app-btn mt-2">Retry</button>
        </div>
      ) : !d ? (
        <div className="mt-4" aria-busy="true" aria-label="Loading activity">
          <div className="h-10 w-2/3 rounded-md bg-white/[0.04] animate-pulse" />
          <div className="mt-4 grid gap-[3px]" style={{ gridTemplateColumns: "repeat(53, minmax(0, 1fr))" }}>
            {Array.from({ length: 53 * 7 }).map((_, i) => <div key={i} className="aspect-square rounded-[4px] bg-white/[0.035]" />)}
          </div>
        </div>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-y-3">
            {metrics.map(([label, value], i) => (
              <div key={label} className={cn("min-w-0 pr-4", i > 0 && "sm:pl-5 sm:border-l sm:border-white/[0.07]")}>
                <div className="text-[12px] text-zinc-400">{label}</div>
                <div className="text-[14px] leading-6 font-medium text-white tabular-nums truncate">{value}</div>
              </div>
            ))}
          </div>

          {noLedger ? (
            <p className="py-8 text-center text-[12px] text-zinc-500">No AI usage has been recorded yet, so there is nothing to chart.</p>
          ) : model && (
            <div ref={wrap} className="relative mt-4">
              {/* Only the grid scrolls sideways; the tooltip sits outside it so it never adds a vertical scrollbar. */}
              <div className="overflow-x-auto overflow-y-hidden">
              <div role="grid" aria-label={`${LABEL[metric]} per day, last 12 months, UTC. Use the arrow keys to move and Enter to open that day's requests.`} tabIndex={0}
                onKeyDown={onKey} onBlur={() => { setActive(null); setHover(null); }}
                className="grid gap-[3px] min-w-[560px] outline-none focus-visible:ring-1 focus-visible:ring-blue-500/60 rounded"
                style={{ gridTemplateColumns: `22px repeat(${model.cols}, minmax(0, 1fr))` }}>
                {model.months.map((m) => (
                  <div key={m.col} className="text-[11px] text-zinc-400 whitespace-nowrap overflow-visible pb-1" style={{ gridRow: 1, gridColumn: m.col + 2 }}>{m.label}</div>
                ))}
                {WEEKDAYS.map(([r, l]) => (
                  <div key={l} className="text-[11px] text-zinc-400 flex items-center" style={{ gridRow: r + 2, gridColumn: 1 }}>{l}</div>
                ))}
                {model.cells.map((c, i) => {
                  const v = c.day[field] as number | null;
                  const unpriced = metric === "spend" && (c.day.unpriced_attempts ?? 0) > 0;
                  return (
                    <button key={c.day.date} type="button" data-i={i} tabIndex={-1}
                      aria-label={c.level < 0 ? `${dateLong(c.day.date)}: no telemetry recorded` : `${dateLong(c.day.date)}: ${LABEL[metric]} ${fmtValue(metric, v)}${unpriced ? ", includes unpriced attempts" : ""}`}
                      onPointerDown={(e) => { lastPointer.current = e.pointerType; }}
                      onMouseEnter={(e) => showTip(i, e.currentTarget)} onMouseLeave={() => setHover(null)}
                      onClick={(e) => {
                        if (lastPointer.current === "touch" && hover?.i !== i) { showTip(i, e.currentTarget); return; }     // first tap previews, second opens
                        if (c.level >= 0) go(c.day.date);
                      }}
                      className={cn("aspect-square rounded-[4px] transition-[filter,box-shadow] hover:brightness-125 focus:outline-none",
                        c.level < 0 && "border border-dashed border-white/[0.07] bg-transparent cursor-default",
                        active === i && "ring-1 ring-white/70", unpriced && c.level > 0 && "shadow-[inset_0_0_0_1px_rgba(251,191,36,0.55)]")}
                      style={{ gridRow: c.row + 2, gridColumn: c.col + 2, background: c.level < 0 ? undefined : LEVEL_COLORS[c.level] }} />
                  );
                })}
              </div>
              </div>

              {tip && hover && (
                <div role="tooltip" className="pointer-events-none absolute z-20 rounded-lg border border-white/[0.12] bg-[var(--app-card)]/95 px-3 py-2 shadow-2xl backdrop-blur-md text-[11px] min-w-[170px]"
                  style={{ left: Math.max(95, Math.min(hover.w - 95, hover.x)), top: hover.y < 120 ? hover.y + 26 : hover.y - 8, transform: hover.y < 120 ? "translateX(-50%)" : "translate(-50%, -100%)" }}>
                  <div className="text-zinc-300 font-medium">{dateLong(tip.date)}</div>
                  {tip.status === "no_data" ? (
                    <div className="text-zinc-500 mt-1">No telemetry recorded for this day</div>
                  ) : (
                    <dl className="mt-1.5 space-y-0.5 text-zinc-400">
                      <div className="flex justify-between gap-6"><dt>AI spend</dt><dd className="text-white tabular-nums">{fmtValue("spend", tip.spend_usd)}</dd></div>
                      <div className="flex justify-between gap-6"><dt>Requests</dt><dd className="text-white tabular-nums">{fmtInt(tip.requests)} <span className="text-zinc-500">({fmtInt(tip.successful_requests)} ok · {fmtInt(tip.failed_requests)} failed)</span></dd></div>
                      <div className="flex justify-between gap-6"><dt>Tokens</dt><dd className="text-white tabular-nums">{fmtInt(tip.tokens_total)}</dd></div>
                      {(tip.unpriced_attempts ?? 0) > 0 && <div className="text-amber-300 pt-1">{tip.unpriced_attempts} unpriced attempt(s): spend is a lower bound</div>}
                      {tip.status === "partial" && !(tip.unpriced_attempts ?? 0) && <div className="text-zinc-500 pt-1">Day still in progress</div>}
                    </dl>
                  )}
                </div>
              )}
            </div>
          )}

          {!noLedger && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
              <div className="flex items-center gap-1.5">
                <span>Less</span>
                {LEVEL_COLORS.map((c, i) => <span key={i} className="h-3 w-3 rounded-[3px]" style={{ background: c }} />)}
                <span>More</span>
              </div>
              <div className="text-zinc-500">
                {idle ? "No activity recorded in this period. " : ""}
                {d.data_since && d.days[0] && d.days[0].date < d.data_since ? `Telemetry starts ${dateLong(d.data_since)}; earlier days (dashed) are unknown, not zero. ` : ""}
                Times in {d.timezone}.
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

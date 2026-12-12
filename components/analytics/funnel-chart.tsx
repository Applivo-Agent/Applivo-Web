"use client";

/* Application funnel as one minimal chart: big stage totals on top, then layered running-total areas (applied,
 * responses, interviews) that fade downwards. Monochrome so it sits with the rest of the app in both themes. */

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";

type Day = { name?: string; applied?: number; responses?: number; interviews?: number };
type Stage = { key: string; name: string; count?: number };
type SeriesKey = "applied" | "responses" | "interviews";

const SERIES: { key: SeriesKey; label: string }[] = [
  { key: "applied", label: "Applied" },
  { key: "responses", label: "Responses" },
  { key: "interviews", label: "Interviews" },
];

export function FunnelChart({ activity, stages, isDark }: { activity: Day[]; stages: Stage[]; isDark: boolean }) {
  const [focus, setFocus] = useState<SeriesKey | "all">("all");

  // Front-to-back shades: applied is the brightest layer, interviews the faintest.
  const shade: Record<SeriesKey, string> = isDark
    ? { applied: "#f4f4f5", responses: "#a1a1aa", interviews: "#63636b" }
    : { applied: "#18181b", responses: "#52525b", interviews: "#a1a1aa" };

  // Running totals, so the layers rise through the period like a funnel filling up.
  const data = useMemo(() => {
    const rows: { name: string; applied: number; responses: number; interviews: number }[] = [];
    for (const d of activity) {
      const last = rows[rows.length - 1];
      rows.push({
        name: d.name ?? "",
        applied: (last?.applied ?? 0) + (Number(d.applied) || 0),
        responses: (last?.responses ?? 0) + (Number(d.responses) || 0),
        interviews: (last?.interviews ?? 0) + (Number(d.interviews) || 0),
      });
    }
    return rows;
  }, [activity]);

  const count = (key: string) => stages.find((s) => s.key === key)?.count ?? 0;
  const applied = count("applied");
  const totals = [
    { label: "Applied", value: applied, sub: "submitted" },
    { label: "Responses", value: count("response"), sub: pct(count("response"), applied) },
    { label: "Interviews", value: count("interview"), sub: pct(count("interview"), applied) },
    { label: "Offers", value: count("offer"), sub: pct(count("offer"), applied) },
  ];
  const empty = data.every((d) => d.applied === 0 && d.responses === 0 && d.interviews === 0);

  return (
    <div>
      {/* Stage totals */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        {totals.map((t) => (
          <div key={t.label} className="min-w-0">
            <p className="text-[12px] text-[var(--app-text-dim)]">{t.label}</p>
            <p className="mt-1 text-[30px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[var(--app-text)]">{t.value}</p>
            <p className="mt-1.5 text-[11.5px] text-[var(--app-label)]">{t.sub}</p>
          </div>
        ))}
      </div>

      {/* Series selector */}
      <div role="tablist" aria-label="Funnel stage" className="mt-7 flex items-end gap-5 overflow-x-auto border-b border-[var(--app-border)] no-scrollbar">
        <span className="pb-2.5 text-[12px] text-[var(--app-label)]">Stage</span>
        {[{ key: "all" as const, label: "All" }, ...SERIES].map((s) => {
          const active = focus === s.key;
          return (
            <button
              key={s.key} type="button" role="tab" aria-selected={active} onClick={() => setFocus(s.key)}
              className={cn(
                "flex shrink-0 items-center gap-2 pb-2.5 text-[12.5px] transition-colors",
                active ? "font-medium text-[var(--app-text)] shadow-[inset_0_-1.5px_0_var(--app-text)]" : "text-[var(--app-text-dim)] hover:text-[var(--app-text)]"
              )}
            >
              {s.key !== "all" && <span className="h-2 w-2 rounded-full" style={{ background: shade[s.key] }} aria-hidden />}
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Layered gradient areas */}
      <div className="relative mt-2 h-72 w-full" role="img" aria-label="Running totals of applications, responses and interviews">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 16, right: 4, left: 0, bottom: 0 }}>
            <defs>
              {SERIES.map((s) => (
                <linearGradient key={s.key} id={`funnel-fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={shade[s.key]} stopOpacity={isDark ? 0.32 : 0.22} />
                  <stop offset="70%" stopColor={shade[s.key]} stopOpacity={0.06} />
                  <stop offset="100%" stopColor={shade[s.key]} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical horizontal={false} stroke="var(--app-border)" />
            <XAxis dataKey="name" tick={{ fill: "var(--chart-axis)", fontSize: 11 }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={28} dy={6} />
            <YAxis allowDecimals={false} tick={{ fill: "var(--chart-axis)", fontSize: 11 }} axisLine={false} tickLine={false} width={34} />
            <Tooltip
              cursor={{ stroke: "var(--app-text)", strokeWidth: 1, strokeOpacity: 0.6 }}
              content={<Readout />}
            />
            {/* Draw back to front so the brightest layer sits on top. */}
            {[...SERIES].reverse().map((s) => {
              const dim = focus !== "all" && focus !== s.key;
              return (
                <Area
                  key={s.key} type="monotone" dataKey={s.key} name={s.label}
                  stroke={shade[s.key]} strokeWidth={focus === s.key ? 1.75 : 1.25} strokeOpacity={dim ? 0.25 : 1}
                  fill={`url(#funnel-fill-${s.key})`} fillOpacity={dim ? 0.15 : 1}
                  activeDot={dim ? false : { r: 3, strokeWidth: 0, fill: shade[s.key] }}
                  isAnimationActive={false}
                />
              );
            })}
          </AreaChart>
        </ResponsiveContainer>
        {empty && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <p className="rounded-md bg-[var(--app-card)] px-3 py-1.5 text-[12.5px] text-[var(--app-text-dim)]">No applications in this period yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

function pct(part: number, whole: number) {
  return whole > 0 ? `${Math.round((part / whole) * 100)}% of applied` : "—";
}

/* Small dark readout pinned to the crosshair, like a price tag. */
// Fixed colours: the readout is always dark, and the light theme remaps text-white, so set them inline.
const TIP_DOT: Record<SeriesKey, string> = { applied: "#f4f4f5", responses: "#a1a1aa", interviews: "#63636b" };

function Readout({ active, payload, label }: { active?: boolean; payload?: { dataKey?: string; value?: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  const order: SeriesKey[] = ["applied", "responses", "interviews"];
  const rows = order.map((k) => ({ k, v: payload.find((p) => p.dataKey === k)?.value ?? 0 }));
  return (
    <div className="rounded-md px-3 py-2 text-[12px] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)]" style={{ background: "#0b0b0c", color: "#fafafa" }}>
      <p className="mb-1 text-[11px]" style={{ color: "#a1a1aa" }}>{label}</p>
      {rows.map((r) => (
        <p key={r.k} className="flex items-center justify-between gap-5 tabular-nums">
          <span className="flex items-center gap-1.5" style={{ color: "#d4d4d8" }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: TIP_DOT[r.k] }} />
            {SERIES.find((s) => s.key === r.k)?.label}
          </span>
          <span className="font-medium" style={{ color: "#fafafa" }}>{r.v}</span>
        </p>
      ))}
    </div>
  );
}

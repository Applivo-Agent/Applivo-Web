import React from "react";

export const CHART_THEME = {
  colors: {
    primary: "rgb(var(--tw-white))",
    secondary: "rgb(var(--tw-zinc-400))",
    accent: "var(--cc-3b82f6)",
    success: "var(--cc-10b981)",
    warning: "var(--cc-f59e0b)",
    danger: "var(--cc-ef4444)",
    purple: "var(--cc-a855f7)",
    cyan: "var(--cc-06b6d4)",
    grid: "var(--chart-grid)",
    axisText: "var(--chart-axis)",
    tooltipBg: "var(--chart-tooltip-bg)",
    tooltipBorder: "var(--chart-tooltip-border)",
  },
  palette: [
    "var(--cc-3b82f6)", // blue
    "var(--cc-10b981)", // emerald
    "var(--cc-8b5cf6)", // purple
    "var(--cc-f59e0b)", // amber
    "var(--cc-06b6d4)", // cyan
    "var(--cc-ec4899)", // pink
    "var(--cc-64748b)", // slate
    "var(--cc-14b8a6)", // teal
  ],
};

/** Formats currency with adaptive precision so micro-costs (e.g. $0.000066) never print as $0 */
export function formatAdaptiveUsd(value: number | null | undefined, precision?: number): string {
  if (value == null) return "—";
  const abs = Math.abs(value);
  if (abs === 0) return "$0.00";
  if (precision != null) return `$${value.toFixed(precision)}`;
  if (abs >= 1000) return `$${(value / 1000).toFixed(1)}k`;
  if (abs >= 1) return `$${value.toFixed(2)}`;
  if (abs >= 0.05) return `$${value.toFixed(3)}`;
  if (abs >= 0.0001) return `$${value.toFixed(5)}`;
  return `$${value.toFixed(6)}`;
}

export function formatExactUsd(value: number | null | undefined, digits: number = 6): string {
  if (value == null) return "—";
  return `$${Number(value).toFixed(digits)}`;
}

export function formatInr(paise: number | null | undefined): string {
  if (paise == null) return "—";
  const rupees = Math.round(paise / 100);
  if (rupees >= 100000) return `₹${(rupees / 100000).toFixed(1)}L`;
  if (rupees >= 1000) return `₹${(rupees / 1000).toFixed(1)}k`;
  return `₹${rupees.toLocaleString("en-IN")}`;
}

export function formatNumberCompact(n: number | null | undefined): string {
  if (n == null) return "—";
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return n.toLocaleString();
}

export interface TooltipPayloadEntry {
  value?: unknown;
  name?: string;
  dataKey?: string | number;
  color?: string;
  fill?: string;
  payload?: unknown;
}

export interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
  valueFormatter?: (val: unknown) => string;
  formatter?: (val: unknown, name?: string) => unknown;
}

export function AdminChartTooltip({
  active,
  payload,
  label,
  valueFormatter,
  formatter,
}: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  const numEntries = payload.filter((p) => typeof p.value === "number");
  const hasDelta = numEntries.length === 2;
  let deltaBadge: React.ReactNode = null;
  if (hasDelta) {
    const v0 = Number(numEntries[0].value);
    const v1 = Number(numEntries[1].value);
    const diff = v0 - v1;
    const pct = v1 !== 0 ? Math.round((diff / v1) * 100) : null;
    const isUp = diff >= 0;
    deltaBadge = (
      <div className={`mt-2 pt-1.5 border-t border-white/[0.06] flex items-center gap-1.5 text-[11px] font-medium ${isUp ? "text-emerald-400" : "text-rose-400"}`}>
        <span className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-full ${isUp ? "bg-emerald-500/20" : "bg-rose-500/20"} text-[9px]`}>
          {isUp ? "▲" : "▼"}
        </span>
        <span>{diff >= 0 ? "+" : ""}{valueFormatter ? valueFormatter(diff) : diff.toLocaleString()}{pct != null ? ` (${diff >= 0 ? "+" : ""}${pct}%)` : ""}</span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[var(--app-card)]/95 p-2.5 shadow-2xl backdrop-blur-md min-w-[150px]">
      {label && (
        <div className="mb-1.5 text-[11px] font-medium text-zinc-400">
          {label}
        </div>
      )}
      <div className="space-y-1.5">
        {payload.map((entry: TooltipPayloadEntry, idx: number) => {
          let displayVal = String(entry.value ?? "");
          let displayName = entry.name || (entry.dataKey != null ? String(entry.dataKey) : undefined);

          if (formatter) {
            const res = formatter(entry.value, displayName);
            if (Array.isArray(res)) {
              displayVal = String(res[0]);
              if (res[1]) displayName = String(res[1]);
            } else if (res != null) {
              displayVal = String(res);
            }
          } else if (valueFormatter) {
            displayVal = valueFormatter(entry.value);
          }

          return (
            <div key={idx} className="flex items-center justify-between gap-3 text-[11.5px]">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-1 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color || entry.fill || "#fff" }}
                />
                <span className="text-zinc-400 font-normal truncate max-w-[140px]">
                  {displayName}
                </span>
              </div>
              <span className="font-medium text-white tabular-nums">
                {displayVal}
              </span>
            </div>
          );
        })}
      </div>
      {deltaBadge}
    </div>
  );
}

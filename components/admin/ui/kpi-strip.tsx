import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { DeltaChip } from "./delta-chip";

export interface KpiItem {
  id?: string;
  label: string;
  value: string | number;
  sub?: React.ReactNode;
  subtext?: React.ReactNode;
  delta?: string | number | null;
  deltaDirection?: "up" | "down" | "neutral";
  invertDeltaTone?: boolean;
  sparkline?: number[];
  tone?: "good" | "warn" | "bad";
  href?: string;
  tooltip?: string;
}

export function MiniSparkline({ data, color = "#94a3b8" }: { data?: number[]; color?: string }) {
  const width = 64;
  const height = 24;

  const hasVariance = data && data.length >= 2 && Math.max(...data) > Math.min(...data);

  if (!data || data.length < 2 || !hasVariance) {
    // Sleek telemetry heartbeat / baseline pulse matching high-end monitoring dashboards
    const d = `M 0,${height - 12} L 46,${height - 12} Q 52,${height - 12} 55,${height - 18} L 60,6 L 65,${height - 6} L 70,${height - 12} L ${width},${height - 12}`;
    return (
      <svg width={width} height={height} className="overflow-visible shrink-0 opacity-80" aria-hidden>
        <path d={d} fill="none" stroke={color} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((val, idx) => [
    (idx / (data.length - 1)) * width,
    height - 6 - ((val - min) / range) * (height - 12),
  ] as const);

  // Smooth quadratic curves
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    d += ` Q${x0.toFixed(1)},${y0.toFixed(1)} ${((x0 + x1) / 2).toFixed(1)},${((y0 + y1) / 2).toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` T${last[0].toFixed(1)},${last[1].toFixed(1)}`;

  return (
    <svg width={width} height={height} className="overflow-visible shrink-0" aria-hidden>
      <path d={d} fill="none" stroke={color} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function KpiStrip({
  items,
  columns,
  className,
}: {
  items: KpiItem[];
  columns?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}) {
  const colCount = columns || (items.length <= 4 ? items.length : items.length <= 6 ? 6 : 4);

  const colClass = {
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-2 lg:grid-cols-4",
    5: "grid-cols-2 md:grid-cols-3 lg:grid-cols-5",
    6: "grid-cols-2 md:grid-cols-3 2xl:grid-cols-6",
  }[colCount as 2 | 3 | 4 | 5 | 6] || "grid-cols-2 lg:grid-cols-4";

  return (
    <div className={cn("grid gap-2.5", colClass, className)}>
      {items.map((item, idx) => {
        const Wrapper: React.ElementType = item.href ? Link : "div";
        const valStr = String(item.value);
        const isLongVal = valStr.length > 8;

        return (
          <Wrapper
            key={item.id ?? idx}
            {...(item.href ? { href: item.href } : {})}
            title={item.tooltip}
            className={cn(
              "rounded-xl bg-[var(--app-card)] border border-[var(--app-border,rgba(255,255,255,0.08))] px-3 py-2.5 flex flex-col justify-between min-w-0 transition-all hover:border-white/20",
              item.href && "cursor-pointer"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <span className="text-[11.5px] font-normal text-zinc-400 truncate block leading-snug">
                  {item.label}
                </span>
                <div
                  className={cn(
                    "font-semibold text-white tracking-tight tabular-nums leading-none mt-1",
                    isLongVal ? "text-[15px]" : "text-[18px]",
                    item.tone === "good" && "text-emerald-400",
                    item.tone === "warn" && "text-amber-400",
                    item.tone === "bad" && "text-rose-400"
                  )}
                >
                  {item.value}
                </div>
              </div>
              <div className="shrink-0 pl-1">
                <MiniSparkline
                  data={item.sparkline}
                  color={
                    item.tone === "bad" ? "#f87171" :
                    item.tone === "warn" ? "#fbbf24" :
                    item.tone === "good" ? "#34d399" :
                    "#94a3b8"
                  }
                />
              </div>
            </div>

            <div className="mt-1.5 text-[10.5px] text-zinc-500 leading-tight truncate flex items-center gap-1.5">
              {item.delta !== undefined && item.delta !== null && (
                <DeltaChip value={item.delta} direction={item.deltaDirection} invertTone={item.invertDeltaTone} />
              )}
              <span className="truncate">{item.sub ?? item.subtext ?? "— No prior data"}</span>
            </div>
          </Wrapper>
        );
      })}
    </div>
  );
}

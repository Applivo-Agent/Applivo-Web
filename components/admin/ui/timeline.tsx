import React from "react";
import { CheckCircle2, Circle, Clock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TimelineItem {
  id?: string;
  event: string;
  at?: string | null;
  detail?: React.ReactNode;
  note?: React.ReactNode;
  status?: "success" | "pending" | "failed" | "neutral";
  icon?: React.ComponentType<{ className?: string }>;
}

export function Timeline({
  items,
  className,
}: {
  items: TimelineItem[];
  className?: string;
}) {
  return (
    <div className={cn("relative pl-5 space-y-3 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1px] before:bg-zinc-800", className)}>
      {items.map((item, idx) => {
        const Icon =
          item.icon ||
          (item.status === "success"
            ? CheckCircle2
            : item.status === "failed"
            ? AlertCircle
            : item.status === "pending"
            ? Clock
            : Circle);

        return (
          <div key={item.id || idx} className="relative group">
            <span
              className={cn(
                "absolute -left-5 top-0.5 flex items-center justify-center w-4 h-4 rounded-full border bg-[var(--sx-bg-121214)] ring-2 ring-[var(--sx-bd-121214)] transition-colors",
                item.status === "success" && "text-emerald-400 border-emerald-500/40",
                item.status === "failed" && "text-rose-400 border-rose-500/40",
                item.status === "pending" && "text-amber-400 border-amber-500/40",
                (!item.status || item.status === "neutral") && "text-zinc-400 border-zinc-700"
              )}
            >
              <Icon className="w-2.5 h-2.5" />
            </span>

            <div className="space-y-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-[13px] font-medium text-white">{item.event}</span>
                {item.at && (
                  <span className="text-[11px] text-zinc-500 tabular-nums">
                    {new Date(item.at).toLocaleString()}
                  </span>
                )}
              </div>
              {item.detail && (
                <div className="text-[11.5px] text-zinc-400 leading-normal">
                  {item.detail}
                </div>
              )}
              {item.note && (
                <div className="text-[11px] text-zinc-500 italic mt-0.5">
                  {item.note}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

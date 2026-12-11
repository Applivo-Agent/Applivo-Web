import React from "react";
import { cn } from "@/lib/utils";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-zinc-800/40 border border-white/[0.02]",
        className
      )}
      {...props}
    />
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-2">
      <div className="h-8 bg-zinc-800/40 rounded-lg" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-3 py-2 px-3 bg-zinc-900/30 rounded-lg">
          {Array.from({ length: cols }).map((_, j) => (
            <div key={j} className="h-3.5 bg-zinc-800/50 rounded flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function KpiSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-3 rounded-xl bg-[var(--app-card)] border border-white/[0.06] space-y-1.5">
          <div className="h-2.5 w-1/2 bg-zinc-800/60 rounded" />
          <div className="h-5 w-3/4 bg-zinc-700/50 rounded" />
          <div className="h-2 w-2/3 bg-zinc-800/40 rounded" />
        </div>
      ))}
    </div>
  );
}

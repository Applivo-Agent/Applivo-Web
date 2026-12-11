import React from "react";
import { cn } from "@/lib/utils";

export type StatusTone = "success" | "warning" | "danger" | "neutral" | "info" | "purple";

interface StatusChipProps {
  status: string;
  label?: string;
  tone?: StatusTone;
  dot?: boolean;
  className?: string;
}

export function getStatusTone(status: string): StatusTone {
  const s = status.toLowerCase().replace(/_/g, " ");
  if (
    [
      "active",
      "succeeded",
      "success",
      "healthy",
      "online",
      "captured",
      "applied",
      "working",
      "fulltime",
      "ok",
      "in sync",
    ].some((x) => s.includes(x))
  ) {
    return "success";
  }
  if (
    [
      "trial",
      "pending",
      "degraded",
      "needs confirmation",
      "needs refund mark",
      "priority",
      "applying",
      "queued",
    ].some((x) => s.includes(x))
  ) {
    return "warning";
  }
  if (
    [
      "failed",
      "cancelled",
      "expired",
      "down",
      "error",
      "conflict",
      "inactive",
      "rejected",
      "deactivated",
    ].some((x) => s.includes(x))
  ) {
    return "danger";
  }
  if (["pro", "premium", "enterprise"].some((x) => s.includes(x))) {
    return "purple";
  }
  if (["admin", "user", "starter"].some((x) => s.includes(x))) {
    return "info";
  }
  return "neutral";
}

export function StatusChip({ status, label, tone, dot = true, className }: StatusChipProps) {
  const actualTone = tone || getStatusTone(status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 h-5 px-2 rounded-md text-[11px] font-medium tracking-normal select-none border",
        actualTone === "success" && "bg-emerald-950/40 text-emerald-300 border-emerald-800/40",
        actualTone === "warning" && "bg-amber-950/40 text-amber-300 border-amber-800/40",
        actualTone === "danger" && "bg-rose-950/40 text-rose-300 border-rose-800/40",
        actualTone === "info" && "bg-sky-950/40 text-sky-300 border-sky-800/40",
        actualTone === "purple" && "bg-purple-950/40 text-purple-300 border-purple-800/40",
        actualTone === "neutral" && "bg-zinc-800/50 text-zinc-300 border-zinc-700/40",
        className
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn(
            "w-1.5 h-1.5 rounded-full shrink-0",
            actualTone === "success" && "bg-emerald-400",
            actualTone === "warning" && "bg-amber-400",
            actualTone === "danger" && "bg-rose-400",
            actualTone === "info" && "bg-sky-400",
            actualTone === "purple" && "bg-purple-400",
            actualTone === "neutral" && "bg-zinc-400"
          )}
        />
      )}
      <span className="capitalize">{label ?? status.replace(/_/g, " ")}</span>
    </span>
  );
}

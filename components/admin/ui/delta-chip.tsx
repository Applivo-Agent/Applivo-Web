import React from "react";
import { cn } from "@/lib/utils";

interface DeltaChipProps {
  value?: number | string | null;
  direction?: "up" | "down" | "neutral";
  format?: "percentage" | "raw";
  invertTone?: boolean; // if true, down is good (e.g. churn, errors, latency)
  className?: string;
}

export function DeltaChip({
  value,
  direction,
  format = "percentage",
  invertTone = false,
  className,
}: DeltaChipProps) {
  if (value === undefined || value === null || value === "" || value === "—") {
    return null;
  }

  const numVal = typeof value === "number" ? value : parseFloat(String(value));
  const isNaNVal = isNaN(numVal);

  const dir =
    direction ||
    (isNaNVal ? "neutral" : numVal > 0 ? "up" : numVal < 0 ? "down" : "neutral");

  const isGood = invertTone ? dir === "down" : dir === "up";
  const isBad = invertTone ? dir === "up" : dir === "down";

  const display =
    typeof value === "string" && (value.includes("%") || isNaNVal)
      ? value.replace(/^[+-]/, "")
      : !isNaNVal
      ? format === "percentage"
        ? (Math.abs(numVal) > 999 ? ">999%" : `${Math.abs(numVal)}%`)
        : Math.abs(numVal).toString()
      : String(value);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 h-5 px-1.5 rounded-md text-[11px] font-medium tracking-normal tabular-nums select-none border",
        isGood && "bg-emerald-950/40 text-emerald-400 border-emerald-800/40",
        isBad && "bg-rose-950/40 text-rose-400 border-rose-800/40",
        !isGood && !isBad && "bg-zinc-800/40 text-zinc-400 border-zinc-700/40",
        className
      )}
    >
      <span aria-hidden="true" className="text-[10px] leading-none">
        {dir === "up" ? "▲" : dir === "down" ? "▼" : "•"}
      </span>
      <span>{display}</span>
    </span>
  );
}

"use client";
import React from "react";
import { cn } from "@/lib/utils";

export const inr = (paise: number | null | undefined) =>
  paise == null ? "—" : `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
export const when = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString([], { timeZone: "UTC", year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }) + " UTC" : "—";
export const day = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString([], { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" }) : "—";

export const card = "rounded-xl border border-[var(--app-border)] bg-[var(--app-card)]";
export const th = "px-3 py-2 text-[11.5px] font-medium text-[var(--app-text-dim)] whitespace-nowrap";
export const td = "px-3 py-2 text-[13px] text-zinc-200";
export const ctl = "h-8 rounded-md bg-transparent border border-[var(--app-border-strong)] px-2.5 text-[13px] text-zinc-200 outline-none focus:border-white/35";

export type Tone = "success" | "warning" | "danger" | "neutral" | "purple" | "info";
export function Pill({ tone = "neutral", children, title }: { tone?: Tone; children: React.ReactNode; title?: string }) {
  const t: Record<Tone, string> = {
    success: "bg-emerald-950/40 text-emerald-300 border-emerald-800/40", warning: "bg-amber-950/40 text-amber-300 border-amber-800/40",
    danger: "bg-rose-950/40 text-rose-300 border-rose-800/40", neutral: "bg-zinc-800/50 text-zinc-300 border-zinc-700/40",
    purple: "bg-purple-950/40 text-purple-300 border-purple-800/40", info: "bg-sky-950/40 text-sky-300 border-sky-800/40",
  };
  return <span title={title} className={cn("inline-flex items-center h-5 px-2 rounded-md border text-[11px] font-medium whitespace-nowrap", t[tone])}>{children}</span>;
}

export const DISPLAY_TONE: Record<string, Tone> = { paid: "success", refunded: "purple", failed: "danger", authorized: "info", pending: "warning", abandoned: "neutral" };

export function StateMessage({ kind, title, detail, action }: { kind: "empty" | "error" | "loading"; title: string; detail?: string; action?: React.ReactNode }) {
  return (
    <div className={cn("px-6 py-10 text-center", card)}>
      <p className={cn("text-[13px] font-medium", kind === "error" ? "text-rose-300" : "text-zinc-200")}>{title}</p>
      {detail && <p className="mt-1 text-[12px] text-[var(--app-text-dim)] max-w-xl mx-auto">{detail}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

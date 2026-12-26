"use client";

import { AlertTriangle, CheckCircle2, Loader2, PlugZap, Puzzle } from "lucide-react";
import { useExtension } from "@/lib/extension";
import { cn } from "@/lib/utils";

export const EXTENSION_STATUS: Record<
  string,
  { text: string; tone: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  connected: { text: "Connected", tone: "text-white", Icon: CheckCircle2 },
  expired: { text: "Needs reconnect", tone: "text-zinc-300", Icon: AlertTriangle },
  subscription_required: { text: "Plan required", tone: "text-zinc-300", Icon: AlertTriangle },
  disconnected: { text: "Installed", tone: "text-zinc-300", Icon: PlugZap },
  checking: { text: "Checking…", tone: "text-zinc-400", Icon: Loader2 },
  not_installed: { text: "Not installed", tone: "text-zinc-400", Icon: Puzzle },
};

/** Fixed-size tile matching the other connection tiles; actions live in the detail view so the grid never reflows. */
export function ExtensionCard({ onOpen }: { onOpen: () => void }) {
  const { status } = useExtension();
  const meta = EXTENSION_STATUS[status] ?? EXTENSION_STATUS.not_installed;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group text-left rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-card)] hover:border-white/20 hover:bg-[var(--app-nested)] p-3.5 flex flex-col justify-between transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30 h-full"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="w-5 h-5 flex items-center justify-center shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/applivo-emblem.webp" alt="" className="w-full h-full object-contain" />
          </div>
          <span className={cn("inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap", meta.tone)}>
            <meta.Icon className={cn("w-3 h-3", status === "checking" && "animate-spin")} />
            {meta.text}
          </span>
        </div>
        <h3 className="mt-2.5 text-[13.5px] font-semibold text-white tracking-tight leading-5">Applivo Browser Extension</h3>
        <p className="mt-1 text-[12px] text-zinc-400 leading-[18px] line-clamp-2">
          Fill and submit supported job forms from your own browser session and logins.
        </p>
      </div>
    </button>
  );
}

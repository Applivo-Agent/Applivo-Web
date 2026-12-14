"use client";
import React from "react";
import Link from "next/link";
import { Globe, ArrowRight } from "lucide-react";
import { Card, CardHeader } from "./ui/card";
import { KpiStrip, type KpiItem } from "./ui/kpi-strip";
import { StatusChip } from "./ui/status-chip";

interface BotStats {
  applications_today: number;
  success_rate: number | null;
  submission_success_rate?: number | null;
  success_rate_basis?: { submitted: number; failed: number };
  failed: number;
  queue_size: number;
  status: string;
}

export function BotTab({ stats }: { stats: BotStats | null }) {
  if (!stats) {
    return (
      <div className="py-6 text-center text-zinc-500 flex flex-col items-center">
        <Globe className="h-4 w-4 text-zinc-500 mb-1.5 animate-pulse" />
        <p className="text-[13px] text-zinc-300">Establishing bot telemetry...</p>
      </div>
    );
  }

  const isRunning = stats.status === "running" || stats.status === "active" || stats.queue_size > 0;

  const kpis: KpiItem[] = [
    {
      id: "submitted",
      label: "Submitted Today",
      value: stats.applications_today.toLocaleString(),
      subtext: "Automated candidate submissions",
    },
    {
      id: "success_rate",
      label: "Submission Success",
      value: stats.success_rate != null ? `${stats.success_rate}%` : "—",
      subtext: stats.success_rate_basis
        ? `${stats.success_rate_basis.submitted} submitted / ${stats.success_rate_basis.failed} failed`
        : "submitted ÷ (submitted + failed)",
    },
    {
      id: "failed",
      label: "Failed Applications",
      value: stats.failed.toLocaleString(),
      subtext: "Submissions needing review",
    },
    {
      id: "queue_size",
      label: "Companion Queue",
      value: stats.queue_size.toLocaleString(),
      subtext: "Awaiting Chrome Companion pickup",
    },
  ];

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      <div>
        <h1 className="text-[length:var(--fs-title)] font-normal leading-7 text-white tracking-[-0.01em]">Bot Operations Monitor</h1>
        <p className="text-[12px] text-zinc-400 mt-0.5 truncate">
          Real-time metrics for automated job application execution and worker throughput.
        </p>
      </div>

      <KpiStrip items={kpis} />

      {/* Bot Execution Status Card */}
      <Card>
        <CardHeader
          title="Execution Telemetry"
          description="Derived directly from candidate application state transitions"
          action={
            <StatusChip
              status={isRunning ? "running" : "idle"}
              label={isRunning ? "Active Pipeline" : "Idle"}
            />
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1.5">
          <div className="p-3 rounded-md bg-[var(--app-nested)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[11px] font-medium text-zinc-400">Companion Queue State</span>
              <div className="text-[13px] font-medium text-white flex items-center gap-1.5">
                <span className={`h-1.5 w-1.5 rounded-full ${stats.queue_size > 0 ? "bg-amber-400" : "bg-emerald-400"}`} />
                <span>{stats.queue_size > 0 ? `${stats.queue_size} awaiting Chrome Companion` : "Companion queue clear"}</span>
              </div>
            </div>
            <Link
              href="/admin/queue"
              className="flex items-center gap-1.5 h-8 px-3 rounded-md bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] text-zinc-300 text-[12px] font-medium border border-[var(--app-border-strong,rgba(255,255,255,0.08))] transition-colors"
            >
              <span>Queue Status</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="p-3 rounded-md bg-[var(--app-nested)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[11px] font-medium text-zinc-400">Infrastructure Liveness</span>
              <div className="text-[13px] font-medium text-white">Celery Daemon Cluster</div>
            </div>
            <Link
              href="/admin/health"
              className="flex items-center gap-1.5 h-8 px-3 rounded-md bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] text-zinc-300 text-[12px] font-medium border border-[var(--app-border-strong,rgba(255,255,255,0.08))] transition-colors"
            >
              <span>System Health</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}

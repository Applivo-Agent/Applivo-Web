"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Loader2, RefreshCw, HeartPulse,
  Database, Zap, Cpu, KeyRound, DollarSign
} from "lucide-react";
import { api } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { StatusChip } from "./ui/status-chip";

interface Component {
  name: string;
  status: "healthy" | "degraded" | "down" | "unknown" | "not_configured";
  detail: string;
  latency_ms: number | null;
  checked_at: string;
  workers?: string[];
  providers?: string[];
  last_success?: string | null;
  last_confirmed_payment?: string | null;
}
interface Health {
  overall: Component["status"];
  checked_at: string;
  components: Component[];
}

const COMPONENT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  database: Database,
  redis: Zap,
  celery: Cpu,
  ai_router: KeyRound,
  razorpay: DollarSign,
};

const when = (v?: string | null) => (v ? new Date(v).toLocaleString() : "never");

export function SystemHealth() {
  const [auto, setAuto] = useState(true);
  const q = useQuery({
    queryKey: ["admin-health"],
    queryFn: () => api.get<Health>("/admin/health/details").then((r) => r.data),
    refetchInterval: auto ? 30_000 : false,
  });

  const overallStatus = q.data?.overall;
  const isHealthy = overallStatus === "healthy";
  const isDegraded = overallStatus === "degraded";

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-white/[0.06]">
        <div>
          <h1 className="text-[length:var(--fs-title)] font-normal leading-7 text-white tracking-[-0.01em]">System Infrastructure Health</h1>
          <p className="text-[12px] text-zinc-400 font-normal mt-0.5">
            Real-time probes executed directly on local and upstream components. &ldquo;Unknown&rdquo; denotes insufficient telemetry.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-[12px] text-zinc-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={auto}
              onChange={(e) => setAuto(e.target.checked)}
              className="accent-white rounded"
            />
            <span>Auto-refresh (30s)</span>
          </label>

          <button
            onClick={() => q.refetch()}
            className="flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[var(--app-border-strong)] bg-[var(--app-card)] hover:bg-white/5 text-zinc-300 text-[12px] font-medium transition-colors"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", q.isFetching && "animate-spin")} />
            <span>Check Now</span>
          </button>
        </div>
      </div>

      {q.isLoading && (
        <div className="py-16 text-center text-zinc-500">
          <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-zinc-500" />
          <p className="text-[12px]">Executing live infrastructure probes...</p>
        </div>
      )}

      {q.isError && (
        <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[13px]">
          {getErrorMessage(q.error, "Health check failed. The API server itself may be unreachable.")}
        </div>
      )}

      {q.data && (
        <div className="space-y-3">
          {/* Overall Health Status Banner */}
          <div
            className={cn(
              "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 rounded-lg border",
              isHealthy
                ? "bg-emerald-500/[0.04] border-emerald-500/20 text-emerald-300"
                : isDegraded
                ? "bg-amber-500/[0.06] border-amber-500/20 text-amber-300"
                : "bg-rose-500/[0.06] border-rose-500/20 text-rose-300"
            )}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full animate-pulse",
                  isHealthy ? "bg-emerald-400" : isDegraded ? "bg-amber-400" : "bg-rose-400"
                )}
              />
              <span className="text-[13.5px] font-semibold text-white">
                Cluster Status:{" "}
                <span className="capitalize">{overallStatus}</span>
              </span>
            </div>
            <span className="text-[11.5px] tabular-nums opacity-80">
              Probes completed: {when(q.data.checked_at)}
            </span>
          </div>

          {/* Component Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {q.data.components.map((c) => {
              const key = c.name.toLowerCase().replace(/[\s-]/g, "_");
              const Icon = COMPONENT_ICONS[key] || HeartPulse;

              return (
                <div
                  key={c.name}
                  className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong)] hover:border-white/10 transition-colors flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-white">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <h2 className="text-[13.5px] font-semibold text-white tracking-tight capitalize">
                          {c.name}
                        </h2>
                      </div>
                      <StatusChip
                        status={c.status === "healthy" ? "success" : c.status === "degraded" ? "warning" : c.status === "down" ? "danger" : "neutral"}
                        label={c.status.replace(/_/g, " ")}
                      />
                    </div>

                    <p className="text-[12px] text-zinc-300 leading-normal mb-2.5">
                      {c.detail || "Operational without warnings"}
                    </p>

                    {/* Stats cells */}
                    <div className="space-y-1 text-[11px] text-zinc-500 pt-2 border-t border-white/[0.04]">
                      {c.latency_ms != null && (
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Probe Latency:</span>
                          <span className="tabular-nums text-zinc-300 font-medium">{c.latency_ms} ms</span>
                        </div>
                      )}
                      {c.workers && c.workers.length > 0 && (
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Nodes Responded:</span>
                          <span className="tabular-nums text-zinc-300">{c.workers.length} nodes</span>
                        </div>
                      )}
                      {c.providers && (
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Providers Ready:</span>
                          <span className="text-zinc-300">{c.providers.join(", ") || "none"}</span>
                        </div>
                      )}
                      {c.last_success !== undefined && (
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Last AI Call:</span>
                          <span className="tabular-nums text-zinc-400">{when(c.last_success)}</span>
                        </div>
                      )}
                      {c.last_confirmed_payment !== undefined && (
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Last Confirmed Pay:</span>
                          <span className="tabular-nums text-zinc-400">{when(c.last_confirmed_payment)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-[10px] tabular-nums text-zinc-500 pt-1.5 border-t border-white/[0.03]">
                    Probed {when(c.checked_at)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

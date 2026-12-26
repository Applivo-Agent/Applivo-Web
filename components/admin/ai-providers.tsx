"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { KeyRound, RefreshCw, ShieldAlert, Cpu } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Card, CardHeader } from "./ui/card";
import { StatusChip } from "./ui/status-chip";
import { formatAdaptiveUsd } from "./ui/chart-theme";
import { ModelCostCard } from "./model-cost-card";
import { ProviderAnalytics } from "./ai/providers-analytics";
import { creditsQuery } from "./queries";

interface Provider {
  name: string;
  key_present: boolean;
  allowed_by_policy: boolean;
  active: boolean;
  calls: number;
  errors: number;
  error_rate: number | null;
  avg_success_latency_ms: number | null;
  last_success: string | null;
  last_error: string | null;
  reported_cost_usd: number;
}

interface Providers {
  days: number;
  providers: Provider[];
  policy: {
    default_model: string;
    backup_enabled: boolean;
    pricing_version: string;
    routes: {
      model: string;
      provider: string;
      order: number;
      input_usd_per_m: number;
      output_usd_per_m: number;
      cached_usd_per_m: number | null;
      used: boolean;
      healthy: boolean;
      failures_in_a_row: number;
      retry_in_s: number;
    }[];
    user_daily_usd_cap: number;
    global_daily_usd_cap: number;
    openrouter_data_collection: string;
  };
}

interface Credits {
  status: "ok" | "partial" | "unavailable" | "not_configured";
  credits?: { total_credits?: number; total_usage?: number; remaining?: number | null } | null;
  key?: {
    usage?: number;
    usage_daily?: number;
    usage_weekly?: number;
    usage_monthly?: number;
    limit?: number | null;
    limit_remaining?: number | null;
    label?: string;
  } | null;
  errors?: Record<string, string>;
  synced_at?: string;
  last_good?: { synced_at: string; credits: Credits["credits"]; key: Credits["key"] } | null;
}

interface Recon {
  as_of: string;
  windows: Record<
    "today" | "week" | "month",
    {
      since: string;
      calls: number;
      reported_cost_usd: number;
      estimated_only_cost_usd: number;
      unpriced_calls: number;
    }
  >;
  definitions: Record<string, string>;
}

const when = (v: string | null | undefined) => (v ? new Date(v).toLocaleString() : "never");

export function AiProviders() {
  const p = useQuery({
    queryKey: ["admin-ai-providers"],
    queryFn: () => api.get<Providers>("/admin/ai/providers", { params: { days: 7 } }).then((r) => r.data),
  });

  const c = useQuery(creditsQuery<Credits>());

  const r = useQuery({
    queryKey: ["admin-cost-recon"],
    queryFn: () => api.get<Recon>("/admin/ai/cost-reconciliation").then((x) => x.data),
  });

  const snap =
    c.data?.status === "ok" || c.data?.status === "partial"
      ? c.data
      : c.data?.last_good
      ? { ...c.data.last_good }
      : null;

  const isStale = c.data && c.data.status !== "ok" && c.data.status !== "partial" && !!c.data.last_good;
  const remainingCredits = snap?.credits?.remaining;
  const isDepleted = remainingCredits != null && remainingCredits <= 0;

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[16px] font-semibold leading-6 tracking-tight text-white">AI Providers &amp; Credits</h1>
          <p className="mt-0.5 text-[12px] text-zinc-400">
            Upstream account balance, key counters, cost reconciliation, and inference provider routing states.
          </p>
        </div>

        <button
          onClick={() => {
            p.refetch();
            c.refetch();
            r.refetch();
          }}
          className="flex items-center gap-1.5 h-8 px-3 rounded-md border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] text-zinc-300 text-[11px] font-medium transition-colors w-fit"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", (p.isFetching || c.isFetching || r.isFetching) && "animate-spin")} />
          <span>Refresh All</span>
        </button>
      </div>

      {/* Hero OpenRouter Balance Card */}
      <Card className={cn(isDepleted && "border-rose-500/40 bg-rose-500/[0.02]")}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-white/[0.04] border border-[var(--app-border-strong)] flex items-center justify-center text-zinc-300 shrink-0">
              <KeyRound className="h-3.5 w-3.5" />
            </div>
            <div>
              <h2 className="text-[13px] font-semibold text-white">OpenRouter Account Balance</h2>
              <p className="text-[11px] text-zinc-400 truncate">
                Live upstream snapshot directly from OpenRouter API
              </p>
            </div>
          </div>

          <span className={cn("text-[11px] tabular-nums", isStale ? "text-amber-400" : "text-zinc-500")}>
            {isStale
              ? `Showing last good snapshot from ${when(c.data?.last_good?.synced_at)}`
              : `Synced ${when(c.data?.synced_at)}`}
          </span>
        </div>

        {c.isLoading ? (
          <div className="py-4 text-center text-zinc-500 text-[11px]">
            Querying OpenRouter balance endpoint...
          </div>
        ) : c.data?.status === "not_configured" ? (
          <div className="p-3 rounded-lg bg-zinc-800/40 border border-white/5 text-[11px] text-zinc-400">
            No OpenRouter API key configured in system environment.
          </div>
        ) : (
          <div className="space-y-3">
            {/* 3 Main Stat Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08] p-3 rounded-lg bg-white/[0.02] border border-white/[0.06]">
              <div className="pb-2.5 sm:pb-0 sm:pr-3">
                <span className="text-[11px] font-medium text-zinc-400">
                  Total purchased
                </span>
                <div className="text-[18px] font-semibold text-white tabular-nums mt-0.5">
                  {formatAdaptiveUsd(snap?.credits?.total_credits)}
                </div>
                <span className="text-[11px] text-zinc-500">Lifetime credited</span>
              </div>

              <div className="py-2 sm:py-0 sm:px-3">
                <span className="text-[11px] font-medium text-zinc-400">
                  Total used
                </span>
                <div className="text-[18px] font-semibold text-zinc-300 tabular-nums mt-0.5">
                  {formatAdaptiveUsd(snap?.credits?.total_usage)}
                </div>
                <span className="text-[11px] text-zinc-500">All-time consumption</span>
              </div>

              <div className="pt-2.5 sm:pt-0 sm:pl-3">
                <span className="text-[11px] font-medium text-zinc-400">
                  Remaining balance
                </span>
                <div
                  className={cn(
                    "text-[18px] font-semibold tabular-nums mt-0.5",
                    isDepleted ? "text-rose-400" : "text-emerald-400"
                  )}
                >
                  {formatAdaptiveUsd(snap?.credits?.remaining)}
                </div>
                <span className="text-[11px] text-zinc-500">Available credits</span>
              </div>
            </div>

            {/* Red Alert Banner if Depleted */}
            {isDepleted && (
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px] text-rose-300 animate-in fade-in">
                <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />
                <span className="truncate">
                  <span className="font-semibold text-white">
                    OpenRouter account balance depleted ({formatAdaptiveUsd(snap?.credits?.remaining)}).
                  </span>{" "}
                  Upstream requests will encounter HTTP 402 Payment Required errors until new credits are purchased.
                </span>
              </div>
            )}

            {/* Key Usage Chips */}
            {snap?.key && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-zinc-400">
                <span className="text-zinc-500">Key Usage:</span>
                <span className="px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/[0.06] tabular-nums text-zinc-200">
                  Total: {formatAdaptiveUsd(snap.key.usage)}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/[0.06] tabular-nums text-zinc-200">
                  Today: {formatAdaptiveUsd(snap.key.usage_daily)}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/[0.06] tabular-nums text-zinc-200">
                  This Week: {formatAdaptiveUsd(snap.key.usage_weekly)}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/[0.06] tabular-nums text-zinc-200">
                  This Month: {formatAdaptiveUsd(snap.key.usage_monthly)}
                </span>
                {snap.key.limit != null && (
                  <span className="px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/[0.06] tabular-nums text-zinc-300">
                    Limit: {formatAdaptiveUsd(snap.key.limit)} ({formatAdaptiveUsd(snap.key.limit_remaining)} left)
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Cost Reconciliation Table */}
      <Card>
        <CardHeader
          title="Cost Reconciliation"
          description="Applivo local usage ledger vs OpenRouter key usage counters for identical UTC windows"
        />

        <div className="overflow-x-auto mt-2">
          <table className="w-full text-left text-[12px] border-collapse">
            <thead>
              <tr className="h-8 border-b border-white/[0.08] text-[11px] font-medium text-zinc-400">
                <th className="py-2 px-3.5 first:pl-0">Window (UTC)</th>
                <th className="py-2 px-3">Applivo calls</th>
                <th className="py-2 px-3">Ledger reported</th>
                <th className="py-2 px-3">Ledger estimate</th>
                <th className="py-2 px-3">Unpriced calls</th>
                <th className="py-2 px-3">OpenRouter key usage</th>
                <th className="py-2 px-3.5 last:pr-0 text-right">Difference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {r.isLoading ? (
                <tr>
                  <td colSpan={7} className="py-5 text-center text-[12px] text-zinc-500">
                    Reconciling ledger records...
                  </td>
                </tr>
              ) : r.data ? (
                (["today", "week", "month"] as const).map((w) => {
                  const lw = r.data!.windows[w];
                  const keyUse = snap?.key
                    ? ({ today: snap.key.usage_daily, week: snap.key.usage_weekly, month: snap.key.usage_monthly } as const)[w]
                    : undefined;
                  const diff = keyUse == null ? null : keyUse - lw.reported_cost_usd;
                  const hasGap = diff != null && Math.abs(diff) > 0.0005;
                  const isExternalKey = diff != null && diff > 0.0005;

                  return (
                    <tr key={w} className="h-9 hover:bg-white/[0.02] transition-colors">
                      <td className="py-2 px-3.5 first:pl-0">
                        <div className="font-medium text-white capitalize">
                          {{ today: "Today", week: "This week (Mon–)", month: "This month" }[w]}
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          since {new Date(lw.since).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-2 px-3 tabular-nums text-zinc-300">{lw.calls.toLocaleString()}</td>
                      <td className="py-2 px-3 tabular-nums text-zinc-200" title={`Raw ledger value: $${lw.reported_cost_usd}`}>
                        {formatAdaptiveUsd(lw.reported_cost_usd, 6)}
                      </td>
                      <td className="py-2 px-3 tabular-nums text-zinc-400" title={`Raw estimate value: $${lw.estimated_only_cost_usd}`}>
                        {formatAdaptiveUsd(lw.estimated_only_cost_usd, 6)}
                      </td>
                      <td className="py-2 px-3 tabular-nums">
                        <span className={cn(lw.unpriced_calls > 0 ? "text-amber-400 font-semibold" : "text-zinc-500")}>
                          {lw.unpriced_calls}
                        </span>
                      </td>
                      <td className="py-2 px-3 tabular-nums text-zinc-300" title={keyUse != null ? `OpenRouter counter: $${keyUse}` : undefined}>
                        {keyUse == null ? "unavailable" : formatAdaptiveUsd(keyUse, 6)}
                      </td>
                      <td className="py-2 px-3 last:pr-0 text-right tabular-nums font-medium">
                        {diff == null ? (
                          <span className="text-zinc-500">—</span>
                        ) : !hasGap ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400" title="Local ledger and provider key match within tolerance ($0.0005)">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            {formatAdaptiveUsd(diff, 6)} (Reconciled)
                          </span>
                        ) : isExternalKey ? (
                          <span className="inline-flex items-center gap-1 text-amber-300" title="OpenRouter key usage exceeds Applivo ledger; indicates external/shared API key usage outside Applivo">
                            {formatAdaptiveUsd(diff, 6)}
                            <span className="text-[11px] px-1 py-0.2 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 font-normal">Shared key</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-400" title="Applivo ledger exceeds upstream reported key usage; review unbilled calls">
                            {formatAdaptiveUsd(diff, 6)}
                            <span className="text-[11px] px-1 py-0.2 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 font-normal">Discrepancy</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : null}
            </tbody>
          </table>
        </div>

        {r.data && (
          <div className="mt-3 pt-2.5 border-t border-white/[0.04] text-[11px] text-zinc-500 space-y-1">
            <div>
              <span className="text-zinc-400 font-medium">Ledger: </span>
              <span>{r.data.definitions.ledger}</span>
            </div>
            <div>
              <span className="text-zinc-400 font-medium">Key usage: </span>
              <span>{r.data.definitions.key_usage}</span>
            </div>
            <div>
              <span className="text-zinc-400 font-medium">Account balance: </span>
              <span>{r.data.definitions.account_balance}</span>
            </div>
          </div>
        )}
      </Card>

      {/* Provider Operational Cards Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-white">Active Providers (Last 7 Days)</h2>
          <span className="text-[11px] tabular-nums text-zinc-400">
            {p.data?.providers.length ?? 0} {(p.data?.providers.length ?? 0) === 1 ? "provider" : "providers"}
          </span>
        </div>

        <div className={`grid grid-cols-1 gap-3 ${(p.data?.providers.length ?? 0) > 1 ? "md:grid-cols-2 lg:grid-cols-3" : ""}`}>
          {p.isLoading ? (
            <div className="col-span-full py-8 text-center text-[11px] text-zinc-500">Loading providers...</div>
          ) : (
            p.data?.providers.map((prov) => {
              const stateStatus = !prov.key_present
                ? "neutral"
                : !prov.allowed_by_policy
                ? "neutral"
                : prov.active
                ? "success"
                : "warning";
              const stateLabel = !prov.key_present
                ? "Not configured"
                : !prov.allowed_by_policy
                ? "Blocked by policy"
                : prov.active
                ? "Active"
                : "Inactive";

              return (
                <div
                  key={prov.name}
                  className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] hover:border-white/10 transition-colors space-y-2.5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-md bg-white/[0.04] border border-white/10 flex items-center justify-center text-white">
                          <Cpu className="h-3.5 w-3.5" />
                        </div>
                        <h3 className="text-[13px] font-semibold text-white capitalize">{prov.name}</h3>
                      </div>
                      <StatusChip status={stateStatus} label={stateLabel} />
                    </div>

                    {/* 3 Stat Cells */}
                    <div className="grid grid-cols-3 gap-2 py-1.5 border-y border-white/[0.04] text-center">
                      <div>
                        <span className="text-[11px] text-zinc-500 font-medium">Calls</span>
                        <div className="text-[12px] font-semibold text-white tabular-nums mt-0.5">{prov.calls}</div>
                      </div>
                      <div>
                        <span className="text-[11px] text-zinc-500 font-medium">Error Rate</span>
                        <div className="text-[12px] font-semibold text-zinc-300 tabular-nums mt-0.5">
                          {prov.error_rate == null ? "—" : `${prov.error_rate}%`}
                        </div>
                      </div>
                      <div>
                        <span className="text-[11px] text-zinc-500 font-medium">Latency</span>
                        <div className="text-[12px] font-semibold text-zinc-300 tabular-nums mt-0.5">
                          {prov.avg_success_latency_ms == null ? "—" : `${prov.avg_success_latency_ms}ms`}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 text-[11px] text-zinc-500 pt-0.5">
                    <div className="flex justify-between">
                      <span>Reported Cost:</span>
                      <span className="tabular-nums text-zinc-300 font-medium">{formatAdaptiveUsd(prov.reported_cost_usd)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Last Success:</span>
                      <span className="tabular-nums text-zinc-400">{when(prov.last_success)}</span>
                    </div>
                    {prov.last_error && (
                      <div className="flex justify-between text-rose-400">
                        <span>Last Error:</span>
                        <span className="tabular-nums">{when(prov.last_error)}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <ModelCostCard />

      {/* Read-Only Routing Policy */}
      {p.data && (
        <Card>
          <CardHeader
            title="Active Routing Policy"
            description="Server-enforced dispatch rules (read-only configuration)"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-2 text-[11px]">
            {[...new Set(p.data.policy.routes.map((r) => r.model))].map((model) => (
              <div key={model} className="sm:col-span-2 lg:col-span-3 p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                <span className="text-zinc-500 text-[11px] font-medium">
                  {model}
                  {model === p.data!.policy.default_model
                    ? " · default for everything"
                    : p.data!.policy.backup_enabled ? " · backup for everything" : " · backup, switched off"}
                </span>
                <ol className="mt-1 space-y-0.5">
                  {p.data!.policy.routes.filter((r) => r.model === model).map((r) => (
                    <li key={r.provider} className="flex flex-wrap justify-between gap-x-3 text-white">
                      <span>{r.order}. {r.provider}{r.healthy ? "" : ` · paused, retry in ${r.retry_in_s}s`}</span>
                      <span className="tabular-nums text-zinc-400">${r.input_usd_per_m} in · ${r.output_usd_per_m} out per 1M</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}

            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04]">
              <span className="text-zinc-500 text-[11px] font-medium">Per-User Daily Cap</span>
              <div className="text-white tabular-nums font-medium mt-0.5">
                {formatAdaptiveUsd(p.data.policy.user_daily_usd_cap)}
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04]">
              <span className="text-zinc-500 text-[11px] font-medium">Global Daily Cap</span>
              <div className="text-white tabular-nums font-medium mt-0.5">
                {formatAdaptiveUsd(p.data.policy.global_daily_usd_cap)}
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04]">
              <span className="text-zinc-500 text-[11px] font-medium">OpenRouter Data Collection</span>
              <div className="text-white font-medium mt-0.5">
                {p.data.policy.openrouter_data_collection || "standard"}
              </div>
            </div>
          </div>
        </Card>
      )}
      <ProviderAnalytics openrouterRemaining={remainingCredits} />
    </div>
  );
}

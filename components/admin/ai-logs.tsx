"use client";

import { VendorLogo, vendorOf } from "@/components/admin/ui/vendor-logo";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import {
  Download,
  Loader2,
  RefreshCw,
  ArrowRight,
  Cpu,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { Card } from "./ui/card";
import { StatusChip } from "./ui/status-chip";
import { CopyId } from "./ui/copy-id";
import { Drawer, DrawerStatTile } from "./ui/drawer";
import { SegmentedControl } from "./ui/segmented-control";
import { formatAdaptiveUsd } from "./ui/chart-theme";
import { SearchInput } from "./ui/search-input";
import { UserPicker } from "./ui/user-picker";

interface Attempt {
  id: string;
  created_at: string;
  request_id: string | null;
  attempt: number | null;
  user_id: string | null;
  user_email: string | null;
  task_type: string | null;
  endpoint: string | null;
  requested_model: string | null;
  model: string;
  provider: string;
  upstream_provider: string | null;
  success: boolean;
  status_code: number;
  error_class: string | null;
  input_tokens: number;
  output_tokens: number;
  cached_tokens: number;
  reasoning_tokens: number;
  provider_cost_usd: number | null;
  estimated_cost_usd: number | null;
  latency_ms: number;
  fallback_used: boolean;
  privacy_mode: string | null;
  upstream_request_id: string | null;
  resource_type: string | null;
  resource_id: string | null;
}

interface Page {
  items: Attempt[];
  total: number;
  page: number;
  page_size: number;
}

function getDisplayCost(a: Attempt): string {
  if (a.provider_cost_usd != null) return formatAdaptiveUsd(a.provider_cost_usd);
  if (a.estimated_cost_usd != null) return `~${formatAdaptiveUsd(a.estimated_cost_usd)}`;
  return "unpriced";
}

export function AiLogs() {
  const url = useSearchParams();
  const initial = url.get("search") ?? "";
  // Drill-down filters arriving from the analytics views (chart/table links). Removable via the chips below.
  const [drill, setDrill] = useState<Record<string, string>>(() => {
    const d: Record<string, string> = {};
    ["provider", "model", "task", "user_id", "since", "until"].forEach((k) => { const v = url.get(k); if (v) d[k] = v; });
    return d;
  });
  const urlDays = Number(url.get("days"));
  const [days, setDays] = useState([1, 7, 30, 90].includes(urlDays) ? urlDays : initial ? 90 : 7);
  const [page, setPage] = useState(1);
  const [applied, setApplied] = useState(initial);
  const [pickedEmail, setPickedEmail] = useState<Record<string, string>>({});
  const [outcome, setOutcome] = useState(url.get("outcome") === "success" ? "ok" : url.get("outcome") === "failed" ? "fail" : "");
  const [fallback, setFallback] = useState(url.get("routing") === "fallback" ? "yes" : url.get("routing") === "primary" ? "no" : "");
  const traffic = url.get("traffic");
  const [includeTest, setIncludeTest] = useState(traffic === "all" || traffic === "test");
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

  const params = {
    days,
    search: applied || undefined,
    include_test: includeTest,
    traffic: traffic === "test" ? "test" : undefined,
    ...drill,
    success: outcome === "" ? undefined : outcome === "ok",
    fallback: fallback === "" ? undefined : fallback === "yes",
  };

  const q = useQuery({
    queryKey: ["admin-ai-logs", params, page],
    queryFn: () =>
      api.get<Page>("/admin/ai/logs", { params: { ...params, page, page_size: 50 } }).then((r) => r.data),
  });

  const exportCsv = async () => {
    try {
      const r = await api.get("/admin/ai/logs/export", { params, responseType: "blob" });
      const url = URL.createObjectURL(r.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ai-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("CSV export downloaded");
    } catch (e) {
      toast.error(getErrorMessage(e, "Export failed"));
    }
  };

  const pages = q.data ? Math.max(1, Math.ceil(q.data.total / q.data.page_size)) : 1;
  const chipText = (k: string, v: string) => {
    const text = (k === "user_id" && (pickedEmail[v] ?? q.data?.items.find((i) => i.user_id === v)?.user_email)) || v;
    return text.length > 28 ? text.slice(0, 28) + "…" : text;
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-[16px] font-semibold leading-6 tracking-tight text-white">AI Request Logs</h1>
          <p className="mt-0.5 text-[12px] text-zinc-400">
            Low-level execution logs per provider attempt. Prompts and completions are omitted for user privacy.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => q.refetch()}
            className="flex items-center gap-1.5 h-8 px-3 rounded-md border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] text-zinc-300 text-[11px] font-medium transition-colors"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", q.isFetching && "animate-spin")} />
            <span>Refresh</span>
          </button>
          <button
            onClick={exportCsv}
            className="flex items-center gap-1.5 h-8 px-3 rounded-md bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-white text-[11px] font-medium transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          value={applied}
          onSearch={(v) => {
            setApplied(v);
            setPage(1);
          }}
          placeholder="Request ID, Langfuse trace ID, user ID or email, model, error..."
          className="flex-1 min-w-[220px] max-w-sm"
        />

        <UserPicker
          className="w-[230px]"
          placeholder="Filter by user…"
          onPick={(u) => {
            setPickedEmail((m) => ({ ...m, [u.id]: u.email }));
            setDrill((d) => ({ ...d, user_id: u.id }));
            setPage(1);
          }}
        />

        {Object.entries(drill).map(([k, v]) => (
          <button
            key={k}
            onClick={() => { setDrill((d) => { const n = { ...d }; delete n[k]; return n; }); setPage(1); }}
            title="Remove filter"
            className="h-8 px-2.5 rounded-md bg-white/[0.04] border border-[var(--app-border-strong)] text-[11px] text-zinc-200 hover:bg-white/[0.08] flex items-center gap-1"
          >
            {k === "user_id" ? "user" : k.replace("_", " ")}: {chipText(k, v)} ×
          </button>
        ))}

        <SegmentedControl
          options={[
            { label: "24h", value: "1" },
            { label: "7d", value: "7" },
            { label: "30d", value: "30" },
            { label: "90d", value: "90" },
          ]}
          value={String(days)}
          onChange={(v) => {
            setDays(Number(v));
            setPage(1);
          }}
        />

        <select
          value={outcome}
          onChange={(e) => {
            setOutcome(e.target.value);
            setPage(1);
          }}
          className="h-8 px-2.5 rounded-md bg-[var(--app-nested,#18181b)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] text-[11px] text-zinc-300 outline-none focus:border-zinc-500 transition-colors"
        >
          <option value="">All outcomes</option>
          <option value="ok">Success (200 OK)</option>
          <option value="fail">Failed attempts</option>
        </select>

        <select
          value={fallback}
          onChange={(e) => {
            setFallback(e.target.value);
            setPage(1);
          }}
          className="h-8 px-2.5 rounded-md bg-[var(--app-nested,#18181b)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] text-[11px] text-zinc-300 outline-none focus:border-zinc-500 transition-colors"
        >
          <option value="">All routes</option>
          <option value="yes">Fallback routing</option>
          <option value="no">Primary only</option>
        </select>

        <label className="flex items-center gap-1.5 text-[11px] text-zinc-400 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={includeTest}
            onChange={(e) => {
              setIncludeTest(e.target.checked);
              setPage(1);
            }}
            className="accent-white rounded"
          />
          <span>Include test traffic</span>
        </label>
      </div>

      {/* Dense Logs Table */}
      <Card>
        {q.isLoading ? (
          <div className="py-8 text-center text-zinc-500 flex flex-col items-center">
            <Loader2 className="h-4 w-4 animate-spin text-zinc-500 mb-1.5" />
            <p className="text-[12px]">Loading AI logs...</p>
          </div>
        ) : q.isError ? (
          <div className="p-3 text-rose-400 text-[11px]">
            {getErrorMessage(q.error, "Failed to load logs")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px] border-collapse">
              <thead>
                <tr className="h-8 border-b border-white/[0.08] text-[11px] font-medium text-zinc-400">
                  <th className="py-2 px-3.5 first:pl-0">Your local time</th>
                  <th className="py-2 px-3">Request ID</th>
                  <th className="py-2 px-3">User</th>
                  <th className="py-2 px-3">Task / Endpoint</th>
                  <th className="py-2 px-3">Model</th>
                  <th className="py-2 px-3">Outcome</th>
                  <th className="py-2 px-3">Tokens (In / Out)</th>
                  <th className="py-2 px-3">Cost</th>
                  <th className="py-2 px-3">Latency</th>
                  <th className="py-2 px-3.5 last:pr-0 text-right">Route</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {q.data!.items.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-[12px] text-zinc-500">
                      No matching AI requests found in this window
                    </td>
                  </tr>
                ) : (
                  q.data!.items.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => item.request_id && setSelectedRequestId(item.request_id)}
                      className="h-9 hover:bg-white/[0.03] cursor-pointer transition-colors"
                    >
                      <td className="py-2 px-3.5 first:pl-0 tabular-nums text-[11px] text-zinc-400 whitespace-nowrap">
                        {new Date(item.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </td>
                      <td className="py-2 px-3 tabular-nums text-[11px] text-zinc-300">
                        {item.request_id ? (
                          <span className="hover:text-white underline decoration-white/20">
                            {item.request_id.slice(0, 8)}...
                            {item.attempt ? ` #${item.attempt}` : ""}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-2 px-3 text-zinc-300 text-[11px] truncate max-w-[150px]">
                        {item.user_email || "system"}
                      </td>
                      <td className="py-2 px-3 text-zinc-300 font-medium whitespace-nowrap">
                        {item.task_type || item.endpoint || "general"}
                      </td>
                      <td className="py-2 px-3 text-zinc-200 font-medium whitespace-nowrap">
                        {item.model.split("/").pop()}
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        <StatusChip
                          status={item.success ? "success" : "danger"}
                          label={item.success ? "200 OK" : item.error_class || `Err ${item.status_code}`}
                        />
                      </td>
                      <td className="py-2 px-3 tabular-nums text-zinc-400 whitespace-nowrap">
                        {item.input_tokens.toLocaleString()} → {item.output_tokens.toLocaleString()}
                      </td>
                      <td className="py-2 px-3 tabular-nums text-zinc-300 whitespace-nowrap">
                        {getDisplayCost(item)}
                      </td>
                      <td className="py-2 px-3 tabular-nums text-zinc-400 whitespace-nowrap">
                        {item.latency_ms}ms
                      </td>
                      <td className="py-2 px-3 last:pr-0 text-right whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-flex items-center h-5 px-2 rounded-md text-[11px] border font-medium",
                            item.fallback_used
                              ? "bg-amber-500/10 text-amber-300 border-amber-500/20"
                              : "bg-white/[0.02] text-zinc-400 border-white/[0.05]"
                          )}
                        >
                          {item.fallback_used ? "fallback" : "primary"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Server-side Pagination Footer */}
        {q.data && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 mt-2.5 border-t border-white/[0.04] text-[11px] text-zinc-400">
            <span>
              Showing {q.data.items.length} of {q.data.total.toLocaleString()} attempts (costs prefixed with ~ are estimates)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-8 px-3 rounded-md bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] text-zinc-300 disabled:opacity-40 text-[11px] font-medium transition-colors"
              >
                Previous
              </button>
              <span className="tabular-nums text-zinc-300 px-1.5 font-medium text-[11px]">
                {page} / {pages}
              </span>
              <button
                disabled={page >= pages}
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                className="h-8 px-3 rounded-md bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] text-zinc-300 disabled:opacity-40 text-[11px] font-medium transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Generation Details Drawer (OpenRouter style) */}
      {selectedRequestId && (
        <GenerationDetailsDrawer
          requestId={selectedRequestId}
          onClose={() => setSelectedRequestId(null)}
        />
      )}
    </div>
  );
}

/** OpenRouter "Generation details" Drawer */
function GenerationDetailsDrawer({
  requestId,
  onClose,
}: {
  requestId: string;
  onClose: () => void;
}) {
  const q = useQuery({
    queryKey: ["admin-ai-request-details", requestId],
    queryFn: () =>
      api
        .get<{ attempts: Attempt[]; succeeded: boolean; fallback_served: boolean }>(
          `/admin/ai/logs/request/${requestId}`
        )
        .then((r) => r.data),
  });

  const attempts = q.data?.attempts || [];
  const primaryAttempt = attempts[0];
  const lastAttempt = attempts[attempts.length - 1];

  const totalCost = attempts.reduce((acc, a) => acc + (a.provider_cost_usd ?? a.estimated_cost_usd ?? 0), 0);
  const maxLatency = Math.max(...attempts.map((a) => a.latency_ms), 0);

  return (
    <Drawer
      open={true}
      onClose={onClose}
      title="Generation Details"
      description={`Request telemetry: ${requestId.slice(0, 16)}...`}
    >
      {q.isLoading ? (
        <div className="py-20 text-center text-zinc-500">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-zinc-500" />
          <p className="text-[12px]">Tracing request attempts...</p>
        </div>
      ) : q.data ? (
        <div className="space-y-4">
          {/* Top KPI Tiles (OpenRouter style) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <DrawerStatTile label="Total Latency" value={`${maxLatency}ms`} />
            <DrawerStatTile label="Total Cost" value={formatAdaptiveUsd(totalCost)} />
            <DrawerStatTile label="Tokens In → Out" value={`${primaryAttempt?.input_tokens ?? 0} → ${lastAttempt?.output_tokens ?? 0}`} />
            <DrawerStatTile
              label="Routing"
              value={q.data.fallback_served ? "Fallback" : "Primary"}
              tone={q.data.fallback_served ? "warn" : "good"}
            />
          </div>

          {/* Provider Waterfall Component (Routing → Provider → Generation) */}
          <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.06] space-y-2.5">
            <div className="text-[11px] font-medium text-zinc-500">
              Provider Execution Waterfall
            </div>
            <div className="flex items-center gap-1.5 text-[11px]">
              <div className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-[var(--app-border-strong)] text-zinc-200 font-medium flex items-center gap-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo-icon.png" alt="" className="h-3.5 w-3.5 object-contain" />
                <span>Applivo Gateway</span>
              </div>
              <ArrowRight className="h-3 w-3 text-zinc-600" />
              <div className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-[var(--app-border-strong)] text-zinc-200 font-medium flex items-center gap-1">
                {vendorOf(primaryAttempt?.upstream_provider || primaryAttempt?.provider) ? <VendorLogo name={primaryAttempt?.upstream_provider || primaryAttempt?.provider} /> : <Cpu className="h-3.5 w-3.5" />}
                <span>{primaryAttempt?.upstream_provider || primaryAttempt?.provider || "OpenRouter"}</span>
              </div>
              <ArrowRight className="h-3 w-3 text-zinc-600" />
              <div className="px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-medium flex items-center gap-1">
                <VendorLogo name={lastAttempt?.model} />
                <span>{lastAttempt?.model.split("/").pop()}</span>
              </div>
            </div>
          </div>

          {/* Request Overview Key/Value list */}
          <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.06] space-y-2 text-[11px]">
            <div className="text-[11px] font-medium text-zinc-500 mb-1.5">
              Request Metadata
            </div>
            <div className="flex justify-between items-center py-1 border-b border-white/[0.04]">
              <span className="text-zinc-400">Request ID</span>
              <CopyId id={requestId} />
            </div>
            <div className="flex justify-between items-center py-1 border-b border-white/[0.04]">
              <span className="text-zinc-400">Trace</span>
              <a href={`/admin/ai/traces/detail/?traceId=${encodeURIComponent(requestId)}`} className="text-zinc-300 hover:text-white hover:underline">Open waterfall</a>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-white/[0.04]">
              <span className="text-zinc-400">Applicant User</span>
              <span className="text-zinc-200">{primaryAttempt?.user_email || "system"}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-white/[0.04]">
              <span className="text-zinc-400">Task Purpose</span>
              <span className="font-medium text-white">{primaryAttempt?.task_type || "General generation"}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-white/[0.04]">
              <span className="text-zinc-400">Overall Status</span>
              <StatusChip
                status={q.data.succeeded ? "success" : "danger"}
                label={q.data.succeeded ? "Execution Succeeded" : "All Attempts Failed"}
              />
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-zinc-400">Privacy Routing Mode</span>
              <span className="text-zinc-300">{primaryAttempt?.privacy_mode || "standard"}</span>
            </div>
          </div>

          {/* Individual Attempts */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-medium text-zinc-500">
              Attempt Trace Log ({attempts.length})
            </div>
            {attempts.map((att) => (
              <div
                key={att.id}
                className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06] space-y-1.5 text-[11px]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium text-white">Attempt #{att.attempt ?? 1}</span>
                    <StatusChip
                      status={att.success ? "success" : "danger"}
                      label={att.success ? "200 OK" : att.error_class || `HTTP ${att.status_code}`}
                    />
                  </div>
                  <span className="tabular-nums text-zinc-400 text-[11px]">{att.latency_ms}ms</span>
                </div>

                <div className="text-zinc-400 text-[11px]">
                  <span className="text-white font-medium">{att.provider}</span>
                  {att.upstream_provider && <span> via {att.upstream_provider}</span>}
                  <span> • {att.model}</span>
                </div>

                <div className="flex items-center justify-between text-zinc-500 text-[11px] pt-1 border-t border-white/[0.04]">
                  <span>
                    Tokens: {att.input_tokens.toLocaleString()} in / {att.output_tokens.toLocaleString()} out ({att.cached_tokens} cached)
                  </span>
                  <span className="tabular-nums text-zinc-300">{getDisplayCost(att)}</span>
                </div>

                {att.upstream_request_id && (
                  <div className="pt-1 flex items-center justify-between text-[11px] text-zinc-500">
                    <span>Upstream ID:</span>
                    <CopyId id={att.upstream_request_id} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}

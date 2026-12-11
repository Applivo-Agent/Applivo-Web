"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Clock,
  Cpu,
  Layers,
  Calendar,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Copy,
} from "lucide-react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { PageHeader } from "../ui/page-header";
import { Drawer } from "../ui/drawer";
import { CopyId } from "../ui/copy-id";
import { StatusChip } from "../ui/status-chip";

export interface InvestigationItem {
  id: string;
  environment: string;
  project_id: string;
  trace_id: string | null;
  observation_id: string | null;
  session_id: string | null;
  callout_type: string;
  status: string;
  delivery_count: number;
  model: string | null;
  provider: string | null;
  prompt_tokens: number | null;
  completion_tokens: number | null;
  total_tokens: number | null;
  total_cost_usd: number | null;
  latency_ms: number | null;
  trace_status: string | null;
  error_message: string | null;
  langfuse_url: string | null;
  created_at: string | null;
  updated_at: string | null;
  processed_at: string | null;
}

export interface InvestigationDetail extends InvestigationItem {
  idempotency_key?: string;
  input_cost_usd?: number | null;
  output_cost_usd?: number | null;
  tags?: string[];
  raw_payload?: Record<string, any>;
  trace_details?: Record<string, any>;
}

export interface StatsResponse {
  total_investigations: number;
  pending_investigations: number;
  completed_investigations: number;
  failed_investigations: number;
  total_tokens: number;
  total_cost_usd: number;
  by_environment: Record<string, number>;
  by_provider: Record<string, number>;
  by_model: Record<string, number>;
}

interface ListResponse {
  items: InvestigationItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export function LangfuseInvestigations({ initialInvestigationId }: { initialInvestigationId?: string }) {
  const queryClient = useQueryClient();

  // Filters state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [envFilter, setEnvFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [providerFilter, setProviderFilter] = useState("all");
  const [modelFilter, setModelFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(initialInvestigationId || null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Queries
  const statsQuery = useQuery({
    queryKey: ["admin-investigations-stats"],
    queryFn: () => api.get<StatsResponse>("/admin/ai/investigations/stats").then((r) => r.data),
    refetchInterval: 15_000,
  });

  const listQuery = useQuery({
    queryKey: [
      "admin-investigations-list",
      page,
      pageSize,
      envFilter,
      statusFilter,
      providerFilter,
      modelFilter,
      search,
    ],
    queryFn: () =>
      api
        .get<ListResponse>("/admin/ai/investigations", {
          params: {
            page,
            page_size: pageSize,
            environment: envFilter !== "all" ? envFilter : undefined,
            status: statusFilter !== "all" ? statusFilter : undefined,
            provider: providerFilter !== "all" ? providerFilter : undefined,
            model: modelFilter !== "all" ? modelFilter : undefined,
            search: search.trim() ? search.trim() : undefined,
          },
        })
        .then((r) => r.data),
    refetchInterval: 15_000,
  });

  const detailQuery = useQuery({
    queryKey: ["admin-investigation-detail", selectedId],
    queryFn: () =>
      api.get<InvestigationDetail>(`/admin/ai/investigations/${selectedId}`).then((r) => r.data),
    enabled: !!selectedId,
  });

  // Retry mutation
  const retryMutation = useMutation({
    mutationFn: (id: string) => api.post(`/admin/ai/investigations/${id}/retry`),
    onSuccess: () => {
      toast.success("Trace re-processing completed");
      queryClient.invalidateQueries({ queryKey: ["admin-investigations-list"] });
      queryClient.invalidateQueries({ queryKey: ["admin-investigations-stats"] });
      queryClient.invalidateQueries({ queryKey: ["admin-investigation-detail", selectedId] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.detail || "Failed to retry investigation");
    },
  });

  // Test simulation mutation
  const simulateMutation = useMutation({
    mutationFn: (mode: string) =>
      api.post("/admin/ai/investigations/test-simulate", { mode }),
    onSuccess: (res: any) => {
      toast.success(res.data?.message || "Simulation dispatched");
      setIsSimulating(false);
      queryClient.invalidateQueries({ queryKey: ["admin-investigations-list"] });
      queryClient.invalidateQueries({ queryKey: ["admin-investigations-stats"] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.detail || "Simulation failed");
      setIsSimulating(false);
    },
  });

  const stats = statsQuery.data;
  const list = listQuery.data;
  const detail = detailQuery.data;

  // Helpers
  const fmtUsd = (num: number | null | undefined) =>
    num != null ? `$${num.toFixed(num < 0.01 ? 5 : 4)}` : "—";
  const fmtInt = (num: number | null | undefined) =>
    num != null ? num.toLocaleString() : "—";
  const fmtMs = (num: number | null | undefined) =>
    num != null ? `${num} ms` : "—";

  return (
    <div className="space-y-4 pb-12">
      <PageHeader
        title="Langfuse Investigations"
        description="Monitor, inspect, and enrich trace investigations received via Langfuse Web Callouts."
        badge={
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Intake
          </span>
        }
        toolbar={
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                queryClient.invalidateQueries({ queryKey: ["admin-investigations-list"] });
                queryClient.invalidateQueries({ queryKey: ["admin-investigations-stats"] });
                toast.success("Refreshed");
              }}
              className="app-btn-secondary text-xs h-8 px-2.5 inline-flex items-center gap-1.5"
              title="Refresh investigations"
            >
              <RefreshCw className={cn("w-3.5 h-3.5", listQuery.isFetching && "animate-spin")} />
              Refresh
            </button>

            <button
              onClick={() => {
                setIsSimulating(true);
                simulateMutation.mutate("valid");
              }}
              disabled={simulateMutation.isPending || isSimulating}
              className="app-btn text-xs h-8 px-2.5 inline-flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700"
              title="Send a synthetic test callout to verify local ingestion"
            >
              <Play className="w-3.5 h-3.5 text-emerald-400" />
              Simulate Callout
            </button>
          </div>
        }
      />

      {/* ── 1. Overview KPI Cards ───────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 p-3.5 space-y-1">
          <div className="text-[11.5px] font-medium text-zinc-400">Total Investigations</div>
          <div className="text-xl font-semibold text-zinc-100 tracking-tight">
            {statsQuery.isLoading ? "..." : fmtInt(stats?.total_investigations)}
          </div>
        </div>

        <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 p-3.5 space-y-1">
          <div className="text-[11.5px] font-medium text-amber-400/90 flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-400" />
            Pending / In Flight
          </div>
          <div className="text-xl font-semibold text-amber-300 tracking-tight">
            {statsQuery.isLoading ? "..." : fmtInt(stats?.pending_investigations)}
          </div>
        </div>

        <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 p-3.5 space-y-1">
          <div className="text-[11.5px] font-medium text-emerald-400/90 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            Completed
          </div>
          <div className="text-xl font-semibold text-emerald-300 tracking-tight">
            {statsQuery.isLoading ? "..." : fmtInt(stats?.completed_investigations)}
          </div>
        </div>

        <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 p-3.5 space-y-1">
          <div className="text-[11.5px] font-medium text-rose-400/90 flex items-center gap-1">
            <XCircle className="w-3 h-3 text-rose-400" />
            Failed
          </div>
          <div className="text-xl font-semibold text-rose-300 tracking-tight">
            {statsQuery.isLoading ? "..." : fmtInt(stats?.failed_investigations)}
          </div>
        </div>

        <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 p-3.5 space-y-1">
          <div className="text-[11.5px] font-medium text-zinc-400 flex items-center gap-1">
            <Cpu className="w-3 h-3 text-zinc-400" />
            Total Tokens
          </div>
          <div className="text-xl font-semibold text-zinc-100 tracking-tight">
            {statsQuery.isLoading ? "..." : fmtInt(stats?.total_tokens)}
          </div>
        </div>

        <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 p-3.5 space-y-1">
          <div className="text-[11.5px] font-medium text-zinc-400">Reported AI Cost</div>
          <div className="text-xl font-semibold text-zinc-100 tracking-tight">
            {statsQuery.isLoading ? "..." : fmtUsd(stats?.total_cost_usd)}
          </div>
        </div>
      </div>

      {/* ── 2. Filters Bar ─────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/40">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
          {/* Search box */}
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search trace ID, observation ID, model..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full h-8 pl-8 pr-3 text-xs rounded-md bg-zinc-950 border border-zinc-800 text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600"
            />
          </div>

          {/* Environment filter */}
          <select
            value={envFilter}
            onChange={(e) => {
              setEnvFilter(e.target.value);
              setPage(1);
            }}
            className="h-8 text-xs rounded-md bg-zinc-950 border border-zinc-800 text-zinc-300 px-2.5 focus:outline-none focus:border-zinc-600"
          >
            <option value="all">All Environments</option>
            <option value="development">Development</option>
            <option value="production">Production</option>
          </select>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-8 text-xs rounded-md bg-zinc-950 border border-zinc-800 text-zinc-300 px-2.5 focus:outline-none focus:border-zinc-600"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending / Processing</option>
            <option value="failed">Failed</option>
          </select>

          {/* Provider filter */}
          {stats?.by_provider && Object.keys(stats.by_provider).length > 0 && (
            <select
              value={providerFilter}
              onChange={(e) => {
                setProviderFilter(e.target.value);
                setPage(1);
              }}
              className="h-8 text-xs rounded-md bg-zinc-950 border border-zinc-800 text-zinc-300 px-2.5 focus:outline-none focus:border-zinc-600"
            >
              <option value="all">All Providers</option>
              {Object.keys(stats.by_provider).map((p) => (
                <option key={p} value={p}>
                  {p} ({stats.by_provider[p]})
                </option>
              ))}
            </select>
          )}

          {/* Model filter */}
          {stats?.by_model && Object.keys(stats.by_model).length > 0 && (
            <select
              value={modelFilter}
              onChange={(e) => {
                setModelFilter(e.target.value);
                setPage(1);
              }}
              className="h-8 text-xs rounded-md bg-zinc-950 border border-zinc-800 text-zinc-300 px-2.5 focus:outline-none focus:border-zinc-600 max-w-[200px] truncate"
            >
              <option value="all">All Models</option>
              {Object.keys(stats.by_model).map((m) => (
                <option key={m} value={m}>
                  {m} ({stats.by_model[m]})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Clear filters shortcut */}
        {(envFilter !== "all" || statusFilter !== "all" || providerFilter !== "all" || modelFilter !== "all" || search) && (
          <button
            onClick={() => {
              setEnvFilter("all");
              setStatusFilter("all");
              setProviderFilter("all");
              setModelFilter("all");
              setSearch("");
              setPage(1);
            }}
            className="text-[11.5px] text-zinc-400 hover:text-white underline underline-offset-4"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* ── 3. Investigation Table ─────────────────────────────────────── */}
      <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900/90 text-zinc-400 border-b border-zinc-800/80 text-[11px] uppercase tracking-wider font-medium">
              <tr>
                <th className="py-2.5 px-3">Trace ID</th>
                <th className="py-2.5 px-3">Observation ID</th>
                <th className="py-2.5 px-3">Model</th>
                <th className="py-2.5 px-3">Provider</th>
                <th className="py-2.5 px-3">Env</th>
                <th className="py-2.5 px-3 text-right">Tokens</th>
                <th className="py-2.5 px-3 text-right">Cost</th>
                <th className="py-2.5 px-3 text-right">Latency</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Created</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50 text-zinc-300">
              {listQuery.isLoading ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-zinc-500">
                    <RefreshCw className="w-5 h-5 mx-auto animate-spin mb-2 text-zinc-400" />
                    Loading investigations...
                  </td>
                </tr>
              ) : list?.items && list.items.length > 0 ? (
                list.items.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedId(row.id)}
                    className="hover:bg-zinc-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-2 px-3 font-mono text-[11px] text-zinc-200">
                      {row.trace_id ? (
                        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <CopyId id={row.trace_id} startLen={8} endLen={4} />
                        </div>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </td>

                    <td className="py-2 px-3 font-mono text-[11px] text-zinc-400">
                      {row.observation_id ? (
                        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <CopyId id={row.observation_id} startLen={6} endLen={4} />
                        </div>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </td>

                    <td className="py-2 px-3 font-medium text-zinc-200 max-w-[160px] truncate" title={row.model || ""}>
                      {row.model || <span className="text-zinc-600">—</span>}
                    </td>

                    <td className="py-2 px-3 text-zinc-400">
                      {row.provider || <span className="text-zinc-600">—</span>}
                    </td>

                    <td className="py-2 px-3">
                      <span
                        className={cn(
                          "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border",
                          row.environment === "production"
                            ? "bg-purple-500/10 text-purple-300 border-purple-500/20"
                            : "bg-blue-500/10 text-blue-300 border-blue-500/20"
                        )}
                      >
                        {row.environment}
                      </span>
                    </td>

                    <td className="py-2 px-3 text-right font-mono text-zinc-300">
                      {fmtInt(row.total_tokens)}
                    </td>

                    <td className="py-2 px-3 text-right font-mono text-zinc-300">
                      {fmtUsd(row.total_cost_usd)}
                    </td>

                    <td className="py-2 px-3 text-right font-mono text-zinc-400">
                      {fmtMs(row.latency_ms)}
                    </td>

                    <td className="py-2 px-3">
                      <StatusChip status={row.status} />
                    </td>

                    <td className="py-2 px-3 text-zinc-400 text-[11px] whitespace-nowrap">
                      {row.created_at ? new Date(row.created_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" }) : "—"}
                    </td>

                    <td className="py-2 px-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-2">
                        {row.langfuse_url && (
                          <a
                            href={row.langfuse_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
                            title="Open trace in Langfuse Cloud"
                          >
                            Langfuse
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                        <button
                          onClick={() => setSelectedId(row.id)}
                          className="px-2 py-0.5 rounded text-[11px] bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700"
                        >
                          Inspect
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-zinc-500">
                    <AlertCircle className="w-6 h-6 mx-auto mb-2 text-zinc-600" />
                    No Langfuse investigations found matching current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        {list && list.total_pages > 1 && (
          <div className="flex items-center justify-between px-3.5 py-2.5 border-t border-zinc-800/80 bg-zinc-900/60 text-xs text-zinc-400">
            <div>
              Showing {list.items.length} of {list.total} investigations
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded border border-zinc-800 bg-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-800 text-zinc-300"
              >
                Previous
              </button>
              <span className="text-zinc-300 font-medium">
                Page {page} of {list.total_pages}
              </span>
              <button
                disabled={page >= list.total_pages}
                onClick={() => setPage((p) => Math.min(list.total_pages, p + 1))}
                className="px-2.5 py-1 rounded border border-zinc-800 bg-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-800 text-zinc-300"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── 4. Investigation Detail Drawer ─────────────────────────────── */}
      <Drawer
        open={!!selectedId}
        onClose={() => setSelectedId(null)}
        title={
          <div className="flex items-center gap-2">
            <span>Investigation Details</span>
            {detail?.status && <StatusChip status={detail.status} />}
          </div>
        }
        description="Detailed metadata, local ledger correlation, and retrieved Langfuse execution data."
        footer={
          <div className="flex items-center justify-between w-full">
            {detail?.langfuse_url ? (
              <a
                href={detail.langfuse_url}
                target="_blank"
                rel="noopener noreferrer"
                className="app-btn text-xs inline-flex items-center gap-1.5"
              >
                Open in Langfuse ↗
              </a>
            ) : (
              <span className="text-xs text-zinc-500">No external trace URL configured</span>
            )}

            <button
              onClick={() => selectedId && retryMutation.mutate(selectedId)}
              disabled={retryMutation.isPending}
              className="app-btn-secondary text-xs inline-flex items-center gap-1.5"
            >
              <RotateCcw className={cn("w-3 h-3", retryMutation.isPending && "animate-spin")} />
              Re-process Trace
            </button>
          </div>
        }
      >
        {detailQuery.isLoading ? (
          <div className="py-12 text-center text-zinc-500">
            <RefreshCw className="w-5 h-5 mx-auto animate-spin mb-2" />
            Loading detail...
          </div>
        ) : detail ? (
          <div className="space-y-5 text-xs text-zinc-300">
            {/* Identification Strip */}
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3.5 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Identifiers & Origin
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-zinc-500 block">Investigation ID</span>
                  <div className="font-mono text-zinc-200 mt-0.5">
                    <CopyId id={detail.id} />
                  </div>
                </div>

                <div>
                  <span className="text-zinc-500 block">Environment</span>
                  <span className="text-zinc-200 font-medium capitalize mt-0.5 block">
                    {detail.environment}
                  </span>
                </div>

                <div>
                  <span className="text-zinc-500 block">Langfuse Project ID</span>
                  <div className="font-mono text-zinc-200 mt-0.5">
                    <CopyId id={detail.project_id} />
                  </div>
                </div>

                <div>
                  <span className="text-zinc-500 block">Callout Trigger Type</span>
                  <span className="text-zinc-200 capitalize font-medium mt-0.5 block">
                    {detail.callout_type}
                  </span>
                </div>

                {detail.trace_id && (
                  <div>
                    <span className="text-zinc-500 block">Trace ID</span>
                    <div className="font-mono text-zinc-200 mt-0.5">
                      <CopyId id={detail.trace_id} />
                    </div>
                  </div>
                )}

                {detail.observation_id && (
                  <div>
                    <span className="text-zinc-500 block">Observation ID</span>
                    <div className="font-mono text-zinc-200 mt-0.5">
                      <CopyId id={detail.observation_id} />
                    </div>
                  </div>
                )}

                {detail.session_id && (
                  <div>
                    <span className="text-zinc-500 block">Session ID</span>
                    <div className="font-mono text-zinc-200 mt-0.5">
                      <CopyId id={detail.session_id} />
                    </div>
                  </div>
                )}

                <div>
                  <span className="text-zinc-500 block">Delivery Attempts</span>
                  <span className="text-zinc-200 font-mono mt-0.5 block">
                    {detail.delivery_count} {detail.delivery_count > 1 ? "(deduplicated)" : ""}
                  </span>
                </div>
              </div>
            </div>

            {/* Model & Execution Metrics */}
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3.5 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                AI Execution Metrics
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-zinc-500 block">Model</span>
                  <span className="font-medium text-zinc-100 mt-0.5 block">
                    {detail.model || "—"}
                  </span>
                </div>

                <div>
                  <span className="text-zinc-500 block">Provider</span>
                  <span className="font-medium text-zinc-100 mt-0.5 block">
                    {detail.provider || "—"}
                  </span>
                </div>

                <div>
                  <span className="text-zinc-500 block">Latency</span>
                  <span className="font-mono text-zinc-100 mt-0.5 block">
                    {fmtMs(detail.latency_ms)}
                  </span>
                </div>

                <div>
                  <span className="text-zinc-500 block">Prompt Tokens</span>
                  <span className="font-mono text-zinc-100 mt-0.5 block">
                    {fmtInt(detail.prompt_tokens)}
                  </span>
                </div>

                <div>
                  <span className="text-zinc-500 block">Completion Tokens</span>
                  <span className="font-mono text-zinc-100 mt-0.5 block">
                    {fmtInt(detail.completion_tokens)}
                  </span>
                </div>

                <div>
                  <span className="text-zinc-500 block">Total Tokens</span>
                  <span className="font-mono text-zinc-100 mt-0.5 block font-semibold">
                    {fmtInt(detail.total_tokens)}
                  </span>
                </div>

                <div>
                  <span className="text-zinc-500 block">Total AI Cost</span>
                  <span className="font-mono text-emerald-400 font-semibold mt-0.5 block">
                    {fmtUsd(detail.total_cost_usd)}
                  </span>
                </div>

                <div>
                  <span className="text-zinc-500 block">Execution Outcome</span>
                  <span className="text-zinc-200 mt-0.5 block">
                    {detail.trace_status || "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* Error callout if present */}
            {detail.error_message && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-rose-400 font-medium">
                  <AlertCircle className="w-4 h-4" />
                  Investigation Error Details
                </div>
                <div className="text-[11.5px] text-rose-200/90 font-mono break-words">
                  {detail.error_message}
                </div>
              </div>
            )}

            {/* Retrieved Trace Metadata */}
            {detail.trace_details && Object.keys(detail.trace_details).length > 0 && (
              <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Retrieved Trace Details
                </div>
                <pre className="p-2 rounded bg-zinc-900 border border-zinc-800/80 text-[11px] text-zinc-300 font-mono overflow-x-auto max-h-48">
                  {JSON.stringify(detail.trace_details, null, 2)}
                </pre>
              </div>
            )}

            {/* Raw Callout Metadata */}
            {detail.raw_payload && (
              <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Original Callout Payload (Sanitized)
                </div>
                <pre className="p-2 rounded bg-zinc-900 border border-zinc-800/80 text-[11px] text-zinc-300 font-mono overflow-x-auto max-h-36">
                  {JSON.stringify(detail.raw_payload, null, 2)}
                </pre>
              </div>
            )}

            {/* Timestamps */}
            <div className="text-[11px] text-zinc-500 flex items-center justify-between border-t border-zinc-800/80 pt-2">
              <span>Received: {detail.created_at ? new Date(detail.created_at).toLocaleString() : "—"}</span>
              <span>Processed: {detail.processed_at ? new Date(detail.processed_at).toLocaleString() : "Pending"}</span>
            </div>
          </div>
        ) : (
          <div className="py-12 text-center text-zinc-500">
            Investigation detail not found
          </div>
        )}
      </Drawer>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Download, Loader2, RefreshCw, List, GitCommit
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { Card, CardHeader } from "./ui/card";
import { StatusChip } from "./ui/status-chip";
import { CopyId } from "./ui/copy-id";
import { Drawer, DrawerStatTile } from "./ui/drawer";
import { Timeline, type TimelineItem } from "./ui/timeline";

interface Entry {
  id: string;
  timestamp: string | null;
  user_id: string | null;
  user_email: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  ip_address: string | null;
  request_id: string | null;
  success: boolean;
  error_code: string | null;
  error_message: string | null;
  details: Record<string, unknown> | null;
  changes: unknown[] | null;
}
interface Page {
  items: Entry[];
  total: number;
  page: number;
  page_size: number;
}

export function AuditLogs() {
  const [days, setDays] = useState(30);
  const [page, setPage] = useState(1);
  const [text, setText] = useState({ search: "", actor: "", action: "" });
  const [applied, setApplied] = useState(text);
  const [result, setResult] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "timeline">("table");
  const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null);

  const params = {
    days,
    search: applied.search || undefined,
    actor: applied.actor || undefined,
    action: applied.action || undefined,
    success: result === "" ? undefined : result === "ok",
  };

  const q = useQuery({
    queryKey: ["admin-audit", params, page],
    queryFn: () =>
      api.get<Page>("/admin/audit-logs", { params: { ...params, page, page_size: 50 } }).then((r) => r.data),
  });

  const exportCsv = async () => {
    try {
      const r = await api.get("/admin/audit-logs/export", { params, responseType: "blob" });
      const url = URL.createObjectURL(r.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Audit log CSV exported");
    } catch (e) {
      toast.error(getErrorMessage(e, "Export failed"));
    }
  };

  const pages = q.data ? Math.max(1, Math.ceil(q.data.total / q.data.page_size)) : 1;

  // Build timeline items from entries
  const timelineItems: TimelineItem[] = (q.data?.items || []).map((e) => ({
    id: e.id,
    event: `${e.action.replace(/[_-]/g, " ")}`,
    at: e.timestamp,
    status: e.success ? "success" : "failed",
    detail: (
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-zinc-300">
          <span className="font-mono text-[11px] text-zinc-400">{e.user_email || "system"}</span>
          <span>•</span>
          <span className="text-zinc-400">{e.resource_type} {e.resource_id ? `#${e.resource_id.slice(0, 8)}` : ""}</span>
        </div>
        {Boolean(e.details?.reason) && (
          <div className="text-[11.5px] text-zinc-400 italic">
            &ldquo;{String(e.details?.reason)}&rdquo;
          </div>
        )}
      </div>
    ),
  }));

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-white/[0.06]">
        <div>
          <h1 className="text-[length:var(--fs-title)] font-normal leading-7 text-white tracking-[-0.01em]">Audit Trail Logs</h1>
          <p className="text-[12px] text-zinc-400 font-normal mt-0.5">
            Immutable log of all administrative actions, system mutations, reasons, and security events.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-md border border-[var(--app-border-strong)] bg-[var(--app-card)] p-0.5 h-8">
            <button
              onClick={() => setViewMode("table")}
              className={cn(
                "flex items-center gap-1.5 h-7 px-2.5 rounded text-[12px] font-medium transition-colors",
                viewMode === "table" ? "bg-white/[0.1] text-white" : "text-zinc-400 hover:text-white"
              )}
            >
              <List className="h-3.5 w-3.5" />
              <span>Table</span>
            </button>
            <button
              onClick={() => setViewMode("timeline")}
              className={cn(
                "flex items-center gap-1.5 h-7 px-2.5 rounded text-[12px] font-medium transition-colors",
                viewMode === "timeline" ? "bg-white/[0.1] text-white" : "text-zinc-400 hover:text-white"
              )}
            >
              <GitCommit className="h-3.5 w-3.5" />
              <span>Timeline</span>
            </button>
          </div>

          <button
            onClick={() => q.refetch()}
            className="h-8 w-8 rounded-md border border-[var(--app-border-strong)] bg-[var(--app-card)] hover:bg-white/5 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
            title="Refresh logs"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", q.isFetching && "animate-spin")} />
          </button>

          <button
            onClick={exportCsv}
            className="flex items-center gap-1.5 h-8 px-2.5 rounded-md bg-[var(--app-card)] hover:bg-white/[0.08] border border-[var(--app-border-strong)] text-white text-[12px] font-medium transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Filter toolbar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setApplied(text);
          setPage(1);
        }}
        className="flex flex-wrap items-center gap-2"
      >
        <input
          value={text.search}
          onChange={(e) => setText({ ...text, search: e.target.value })}
          placeholder="Search action, email, resource ID…"
          className="flex-1 min-w-[180px] max-w-xs h-8 px-2.5 rounded-md bg-[var(--app-card)] border border-[var(--app-border-strong)] text-[13px] text-white placeholder:text-zinc-500 outline-none focus:border-white/20"
        />

        <input
          value={text.actor}
          onChange={(e) => setText({ ...text, actor: e.target.value })}
          placeholder="Operator email"
          className="w-36 h-8 px-2.5 rounded-md bg-[var(--app-card)] border border-[var(--app-border-strong)] text-[13px] text-white placeholder:text-zinc-500 outline-none focus:border-white/20"
        />

        <input
          value={text.action}
          onChange={(e) => setText({ ...text, action: e.target.value })}
          placeholder="Action type (e.g. refund)"
          className="w-36 h-8 px-2.5 rounded-md bg-[var(--app-card)] border border-[var(--app-border-strong)] text-[13px] text-white placeholder:text-zinc-500 outline-none focus:border-white/20"
        />

        <select
          value={days}
          onChange={(e) => {
            setDays(Number(e.target.value));
            setPage(1);
          }}
          className="h-8 px-2 rounded-md bg-[var(--app-card)] border border-[var(--app-border-strong)] text-[12px] text-zinc-300 outline-none"
        >
          {[1, 7, 30, 90, 365].map((n) => (
            <option key={n} value={n}>
              Last {n}d
            </option>
          ))}
        </select>

        <select
          value={result}
          onChange={(e) => {
            setResult(e.target.value);
            setPage(1);
          }}
          className="h-8 px-2 rounded-md bg-[var(--app-card)] border border-[var(--app-border-strong)] text-[12px] text-zinc-300 outline-none"
        >
          <option value="">All Results</option>
          <option value="ok">Succeeded Only</option>
          <option value="fail">Failed Only</option>
        </select>

        <button
          type="submit"
          className="h-8 px-3 rounded-md bg-white/[0.05] hover:bg-white/[0.09] text-white text-[12px] font-medium border border-white/10 transition-colors"
        >
          Apply Filters
        </button>
      </form>

      {/* Main Content: Table or Timeline */}
      {viewMode === "table" ? (
        <Card>
          {q.isLoading ? (
            <div className="py-16 text-center text-zinc-500">
              <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-zinc-500" />
              <p className="text-[12px]">Loading audit events...</p>
            </div>
          ) : q.isError ? (
            <div className="p-3 text-rose-400 text-[13px]">
              {getErrorMessage(q.error, "Failed to load audit trail")}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.06] h-8 text-[11.5px] font-medium text-zinc-400 normal-case">
                    <th className="py-1 px-3.5 first:pl-0 font-medium">Timestamp</th>
                    <th className="py-1 px-3.5 font-medium">Operator</th>
                    <th className="py-1 px-3.5 font-medium">Action</th>
                    <th className="py-1 px-3.5 font-medium">Target Resource</th>
                    <th className="py-1 px-3.5 font-medium">Outcome</th>
                    <th className="py-1 px-3.5 last:pr-0 text-right font-medium">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {q.data!.items.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[13px] text-zinc-500">
                        No audit events match current criteria
                      </td>
                    </tr>
                  ) : (
                    q.data!.items.map((e) => (
                      <tr
                        key={e.id}
                        onClick={() => setSelectedEntry(e)}
                        className="h-9 hover:bg-white/[0.02] cursor-pointer transition-colors"
                      >
                        <td className="py-2 px-3.5 first:pl-0 tabular-nums text-[12px] text-zinc-400 whitespace-nowrap">
                          {e.timestamp ? new Date(e.timestamp).toLocaleString() : "—"}
                        </td>
                        <td className="py-2 px-3.5 text-[13px] text-zinc-300">
                          {e.user_email || "system"}
                        </td>
                        <td className="py-2 px-3.5 font-medium text-white capitalize text-[13px]">
                          {e.action.replace(/[_-]/g, " ")}
                        </td>
                        <td className="py-2 px-3.5 font-mono text-zinc-400 text-[12px]">
                          {e.resource_type}
                          {e.resource_id && (
                            <span className="text-zinc-500 ml-1">#{e.resource_id.slice(0, 8)}</span>
                          )}
                        </td>
                        <td className="py-2 px-3.5">
                          <StatusChip
                            status={e.success ? "success" : "danger"}
                            label={e.success ? "Success" : e.error_code || "Failed"}
                          />
                        </td>
                        <td className="py-2 px-3.5 last:pr-0 text-right font-mono text-[11.5px] text-zinc-500">
                          {e.ip_address || "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {q.data && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 mt-2.5 border-t border-white/[0.04] text-[11.5px] text-zinc-400">
              <span className="tabular-nums">{q.data.total.toLocaleString()} total audit entries</span>
              <div className="flex items-center gap-1.5">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-8 px-2.5 rounded-md bg-[var(--app-card)] hover:bg-white/[0.06] border border-[var(--app-border-strong)] text-zinc-300 text-[12px] font-medium disabled:opacity-40 transition-colors"
                >
                  Previous
                </button>
                <span className="tabular-nums text-zinc-300 text-[12px] px-1">
                  {page} / {pages}
                </span>
                <button
                  disabled={page >= pages}
                  onClick={() => setPage((p) => Math.min(pages, p + 1))}
                  className="h-8 px-2.5 rounded-md bg-[var(--app-card)] hover:bg-white/[0.06] border border-[var(--app-border-strong)] text-zinc-300 text-[12px] font-medium disabled:opacity-40 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </Card>
      ) : (
        <Card>
          <CardHeader title="Audit Event Timeline" description="Chronological flow of platform actions" />
          <div className="mt-3 pt-1">
            <Timeline items={timelineItems} />
          </div>
        </Card>
      )}

      {/* Audit Detail Drawer */}
      {selectedEntry && (
        <Drawer
          open={true}
          onClose={() => setSelectedEntry(null)}
          title="Audit Log Entry"
          description={`Action: ${selectedEntry.action}`}
        >
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2">
              <DrawerStatTile
                label="Result"
                value={selectedEntry.success ? "Succeeded" : "Failed"}
                tone={selectedEntry.success ? "good" : "bad"}
              />
              <DrawerStatTile label="Operator" value={selectedEntry.user_email || "System"} />
            </div>

            <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.06] space-y-2 text-[11.5px]">
              <div className="text-[11px] font-medium text-zinc-400 mb-1.5">
                Event Metadata
              </div>
              <div className="flex justify-between items-center py-1 border-b border-white/[0.04]">
                <span className="text-zinc-400">Timestamp</span>
                <span className="tabular-nums text-white">{selectedEntry.timestamp ? new Date(selectedEntry.timestamp).toLocaleString() : "—"}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-white/[0.04]">
                <span className="text-zinc-400">Action</span>
                <span className="font-medium text-white capitalize">{selectedEntry.action}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-white/[0.04]">
                <span className="text-zinc-400">Target</span>
                <span className="font-mono text-zinc-200">{selectedEntry.resource_type} {selectedEntry.resource_id ? `#${selectedEntry.resource_id}` : ""}</span>
              </div>
              {selectedEntry.request_id && (
                <div className="flex justify-between items-center py-1 border-b border-white/[0.04]">
                  <span className="text-zinc-400">Request ID</span>
                  <CopyId id={selectedEntry.request_id} />
                </div>
              )}
              {selectedEntry.ip_address && (
                <div className="flex justify-between items-center py-1">
                  <span className="text-zinc-400">Client IP</span>
                  <span className="font-mono text-zinc-300">{selectedEntry.ip_address}</span>
                </div>
              )}
            </div>

            {selectedEntry.details && (
              <div className="space-y-1">
                <span className="text-[11px] font-medium text-zinc-400">
                  Payload &amp; Details
                </span>
                <pre className="p-2.5 rounded-lg bg-black/40 border border-white/[0.06] text-[11px] font-mono text-zinc-300 overflow-x-auto">
                  {JSON.stringify(selectedEntry.details, null, 2)}
                </pre>
              </div>
            )}

            {selectedEntry.changes && selectedEntry.changes.length > 0 && (
              <div className="space-y-1">
                <span className="text-[11px] font-medium text-zinc-400">
                  State Changes Diff
                </span>
                <pre className="p-2.5 rounded-lg bg-black/40 border border-white/[0.06] text-[11px] font-mono text-zinc-300 overflow-x-auto">
                  {JSON.stringify(selectedEntry.changes, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </Drawer>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { Card } from "./ui/card";
import { StatusChip } from "./ui/status-chip";

const titleCase = (v: string) => v.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

function Pager({ page, total, size, set }: { page: number; total: number; size: number; set: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / size));
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 mt-2.5 border-t border-white/[0.04] text-[11.5px] text-zinc-400">
      <span className="tabular-nums">{total.toLocaleString()} total entries</span>
      <div className="flex items-center gap-1.5">
        <button
          disabled={page <= 1}
          onClick={() => set(page - 1)}
          className="h-8 px-2.5 rounded-md bg-[var(--app-card)] hover:bg-white/[0.06] border border-[var(--app-border-strong)] text-zinc-300 text-[12px] font-medium disabled:opacity-40 transition-colors"
        >
          Previous
        </button>
        <span className="tabular-nums text-zinc-300 text-[12px] px-1">
          {page} / {pages}
        </span>
        <button
          disabled={page >= pages}
          onClick={() => set(page + 1)}
          className="h-8 px-2.5 rounded-md bg-[var(--app-card)] hover:bg-white/[0.06] border border-[var(--app-border-strong)] text-zinc-300 text-[12px] font-medium disabled:opacity-40 transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
}

interface AppItem {
  id: string;
  job_title: string;
  company: string;
  status: string;
  error: string | null;
  retry_count: number;
  created_at: string | null;
}
interface AppPage {
  items: AppItem[];
  total: number;
  page: number;
  page_size: number;
  breakdown: Record<string, number>;
  submitted: number;
}

export function UserApplications({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const q = useQuery({
    queryKey: ["admin-user-apps", userId, page, status],
    queryFn: () =>
      api
        .get<AppPage>(`/admin/users/${userId}/applications`, {
          params: { page, page_size: 20, status: status || undefined },
        })
        .then((r) => r.data),
    placeholderData: keepPreviousData,
  });

  if (q.isLoading) {
    return (
      <div className="py-16 text-center text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-zinc-500" />
        <p className="text-[12px]">Loading user applications...</p>
      </div>
    );
  }

  if (q.isError || !q.data) {
    return (
      <p className="p-3 text-[13px] text-rose-400">
        {getErrorMessage(q.error, "Failed to load applications")}
      </p>
    );
  }

  const d = q.data;

  return (
    <Card className="space-y-3">
      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
        <span className="text-zinc-300 font-medium mr-1 tabular-nums">{d.submitted} total submitted</span>
        {Object.entries(d.breakdown).map(([k, n]) => {
          const active = status === k;
          return (
            <button
              key={k}
              onClick={() => {
                setStatus(status === k ? "" : k);
                setPage(1);
              }}
              className={cn(
                "h-8 px-2.5 rounded-md border text-[12px] font-medium transition-colors inline-flex items-center gap-1",
                active
                  ? "bg-white text-black border-white"
                  : "bg-[var(--app-card)] text-zinc-400 border-[var(--app-border-strong)] hover:text-white"
              )}
            >
              <span>{titleCase(k)}</span>
              <span className="tabular-nums text-[10.5px]">({n})</span>
            </button>
          );
        })}
      </div>

      <div className={cn("overflow-x-auto", q.isPlaceholderData && "opacity-60")}>
        <table className="w-full text-left text-[13px] border-collapse">
          <thead>
            <tr className="border-b border-white/[0.06] h-8 text-[11.5px] font-medium text-zinc-400 normal-case">
              <th className="py-1 px-3.5 first:pl-0 font-medium">Job Title</th>
              <th className="py-1 px-3.5 font-medium">Company</th>
              <th className="py-1 px-3.5 font-medium">Status</th>
              <th className="py-1 px-3.5 font-medium">Retries</th>
              <th className="py-1 px-3.5 font-medium">Error</th>
              <th className="py-1 px-3.5 last:pr-0 text-right font-medium">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {d.items.map((a) => (
              <tr key={a.id} className="h-9 hover:bg-white/[0.02] transition-colors">
                <td className="py-2 px-3.5 first:pl-0 font-medium text-white max-w-[220px] truncate text-[13px]">
                  {a.job_title}
                </td>
                <td className="py-2 px-3.5 text-zinc-300 text-[13px]">{a.company}</td>
                <td className="py-2 px-3.5">
                  <StatusChip
                    status={a.status.toLowerCase() === "applied" ? "success" : a.status.toLowerCase() === "failed" ? "danger" : "warning"}
                    label={titleCase(a.status)}
                  />
                </td>
                <td className="py-2 px-3.5 tabular-nums text-zinc-400 text-[13px]">{a.retry_count}</td>
                <td className="py-2 px-3.5 text-zinc-400 max-w-[240px] truncate text-[12px]" title={a.error ?? undefined}>
                  {a.error ? <span className="text-rose-400 font-mono text-[11px]">{a.error}</span> : "—"}
                </td>
                <td className="py-2 px-3.5 last:pr-0 text-right tabular-nums text-zinc-500 text-[12px]">
                  {a.created_at ? new Date(a.created_at).toLocaleDateString() : "—"}
                </td>
              </tr>
            ))}
            {d.items.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-[13px] text-zinc-500">
                  No applications recorded
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pager page={page} total={d.total} size={d.page_size} set={setPage} />
    </Card>
  );
}

interface AuditItem {
  id: string;
  timestamp: string | null;
  actor_email: string | null;
  by_this_user: boolean;
  action: string;
  resource_type: string;
  resource_id: string | null;
  success: boolean;
  error_message: string | null;
  details: Record<string, unknown> | null;
}

export function UserAudit({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const q = useQuery({
    queryKey: ["admin-user-audit", userId, page],
    queryFn: () =>
      api
        .get<{ items: AuditItem[]; total: number; page_size: number }>(`/admin/users/${userId}/audit`, {
          params: { page, page_size: 25 },
        })
        .then((r) => r.data),
    placeholderData: keepPreviousData,
  });

  if (q.isLoading) {
    return (
      <div className="py-16 text-center text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-zinc-500" />
        <p className="text-[12px]">Loading user audit trail...</p>
      </div>
    );
  }

  if (q.isError || !q.data) {
    return (
      <p className="p-3 text-[13px] text-rose-400">
        {getErrorMessage(q.error, "Failed to load audit entries")}
      </p>
    );
  }

  const d = q.data;

  return (
    <Card className="space-y-3">
      <div className={cn("overflow-x-auto", q.isPlaceholderData && "opacity-60")}>
        <table className="w-full text-left text-[13px] border-collapse">
          <thead>
            <tr className="border-b border-white/[0.06] h-8 text-[11.5px] font-medium text-zinc-400 normal-case">
              <th className="py-1 px-3.5 first:pl-0 font-medium">Timestamp</th>
              <th className="py-1 px-3.5 font-medium">Actor</th>
              <th className="py-1 px-3.5 font-medium">Action</th>
              <th className="py-1 px-3.5 font-medium">Resource</th>
              <th className="py-1 px-3.5 font-medium">Outcome</th>
              <th className="py-1 px-3.5 last:pr-0 text-right font-medium">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {d.items.map((item) => (
              <tr key={item.id} className="h-9 hover:bg-white/[0.02] transition-colors">
                <td className="py-2 px-3.5 first:pl-0 tabular-nums text-[12px] text-zinc-400 whitespace-nowrap">
                  {item.timestamp ? new Date(item.timestamp).toLocaleString() : "—"}
                </td>
                <td className="py-2 px-3.5 text-zinc-300 text-[13px]">
                  {item.by_this_user ? (
                    <span className="text-zinc-400">User Self-Action</span>
                  ) : (
                    item.actor_email || "System Admin"
                  )}
                </td>
                <td className="py-2 px-3.5 font-medium text-white capitalize text-[13px]">
                  {item.action?.replace(/[_-]/g, " ") || "Event"}
                </td>
                <td className="py-2 px-3.5 font-mono text-zinc-400 text-[12px]">
                  {item.resource_type} {item.resource_id ? `#${item.resource_id.slice(0, 8)}` : ""}
                </td>
                <td className="py-2 px-3.5">
                  <StatusChip
                    status={item.success ? "success" : "danger"}
                    label={item.success ? "Success" : "Failed"}
                  />
                </td>
                <td className="py-2 px-3.5 last:pr-0 text-right text-zinc-400 italic text-[12px] truncate max-w-[200px]">
                  {item.details?.reason ? `"${String(item.details.reason)}"` : "—"}
                </td>
              </tr>
            ))}
            {d.items.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-[13px] text-zinc-500">
                  No recorded audit events for this user
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pager page={page} total={d.total} size={d.page_size} set={setPage} />
    </Card>
  );
}

"use client";
import React, { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { PageHeader } from "../ui/page-header";
import { KpiStrip, type KpiItem } from "../ui/kpi-strip";
import { SegmentedControl } from "../ui/segmented-control";
import { card, ctl, Pill, StateMessage, th, td, when, type Tone } from "./shared";

interface Ev { id: string; event_id: string | null; event_type: string; entity_id: string | null; status: string; attempts: number; duplicates: number; error: string | null; received_at: string; processed_at: string | null }
interface Res { total: number; counts: Record<string, number>; by_type: { event_type: string; count: number }[]; duplicate_deliveries: number; retried_deliveries: number; last_received_at: string | null; items: Ev[] }
const TONE: Record<string, Tone> = { processed: "success", failed: "danger", received: "warning" };

export function Webhooks() {
  const [days, setDays] = useState(7);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const q = useQuery({
    queryKey: ["pay-webhooks", days, status, page],
    queryFn: () => api.get<Res>("/admin/webhooks/events", { params: { days, status: status || undefined, page, page_size: 50 } }).then((r) => r.data),
    placeholderData: keepPreviousData, refetchInterval: 30_000,
  });
  const d = q.data;
  const c = d?.counts ?? {};
  const items: KpiItem[] = d ? [
    { label: "Deliveries", value: String(Object.values(c).reduce((a, b) => a + b, 0)), sub: d.last_received_at ? `last ${when(d.last_received_at)}` : "none recorded yet" },
    { label: "Processed", value: String(c.processed ?? 0), tone: "good" },
    { label: "Failed", value: String(c.failed ?? 0), tone: c.failed ? "bad" : undefined, sub: "handler returned an error" },
    { label: "Stuck", value: String(c.received ?? 0), tone: c.received ? "warn" : undefined, sub: "received, never finished" },
    { label: "Duplicates", value: String(d.duplicate_deliveries), sub: `${d.retried_deliveries} retried after failure` },
  ] : [];
  return (
    <div className="space-y-3">
      <PageHeader title="Webhooks" description="Razorpay payment and subscription events received by Applivo" className="mb-0"
        toolbar={<>
          <select aria-label="Status" className={ctl} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All statuses</option><option value="processed">Processed</option><option value="failed">Failed</option><option value="received">Stuck</option>
          </select>
          <SegmentedControl options={[{ label: "24H", value: "1" }, { label: "7D", value: "7" }, { label: "30D", value: "30" }]} value={String(days)} onChange={(v) => { setDays(Number(v)); setPage(1); }} />
        </>} />
      {q.isError && <StateMessage kind="error" title="Could not load webhook events" detail={getErrorMessage(q.error, "Request failed")} />}
      {d && (
        <div className="rounded-xl border border-white/[0.08] bg-[var(--app-card)] p-3 text-[12.5px] space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-zinc-300">Endpoint <span className="text-[11.5px] font-mono text-zinc-400">/api/payments/webhook</span></span>
            <span className="text-[11px] text-zinc-400">Each delivery must carry a valid HMAC-SHA256 signature</span>
          </div>
          <p className="text-[11.5px] text-zinc-400">
            Events handled: <code className="text-zinc-300">payment.captured</code>, <code className="text-zinc-300">payment.failed</code>, <code className="text-zinc-300">subscription.authenticated</code>, <code className="text-zinc-300">subscription.activated</code>, <code className="text-zinc-300">subscription.charged</code>, <code className="text-zinc-300">subscription.cancelled</code>, <code className="text-zinc-300">subscription.completed</code>, <code className="text-zinc-300">refund.created</code>, <code className="text-zinc-300">refund.processed</code>, <code className="text-zinc-300">payment.dispute.created</code>.
          </p>
        </div>
      )}
      {d && <KpiStrip items={items} columns={5} />}
      {d && d.total === 0 && <StateMessage kind="empty" title="No webhook deliveries recorded in this period"
        detail={`Razorpay sent this server no events in the last ${days === 1 ? "24 hours" : `${days} days`}. This page does not probe the endpoint itself.`} />}
      {d && d.items.length > 0 && (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full">
            <thead className="border-b border-[var(--app-border)]"><tr>
              <th className={`${th} text-left`}>Received (UTC)</th><th className={`${th} text-left`}>Event</th><th className={`${th} text-left`}>Entity</th>
              <th className={`${th} text-right`}>Attempts</th><th className={`${th} text-right`}>Duplicates</th><th className={`${th} text-left`}>Status</th><th className={`${th} text-left`}>Error</th>
            </tr></thead>
            <tbody className="divide-y divide-[var(--app-border)]">
              {d.items.map((e) => (
                <tr key={e.id}>
                  <td className={`${td} whitespace-nowrap`}>{when(e.received_at)}</td>
                  <td className={td}>{e.event_type}</td>
                  <td className={td}><span className="font-mono text-[12px]">{e.entity_id ?? "—"}</span></td>
                  <td className={`${td} text-right tabular-nums`}>{e.attempts}</td>
                  <td className={`${td} text-right tabular-nums`}>{e.duplicates}</td>
                  <td className={td}><Pill tone={TONE[e.status] ?? "neutral"}>{e.status === "received" ? "stuck" : e.status}</Pill></td>
                  <td className={`${td} max-w-[260px] truncate text-rose-300`} title={e.error ?? ""}>{e.error ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between px-3 py-2 border-t border-[var(--app-border)] text-[12px] text-[var(--app-text-dim)]">
            <span>{d.total} events</span>
            <span className="inline-flex gap-3">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="hover:text-white disabled:opacity-40">Previous</button>
              <button disabled={page * 50 >= d.total} onClick={() => setPage(page + 1)} className="hover:text-white disabled:opacity-40">Next</button>
            </span>
          </div>
        </div>
      )}
      <p className="text-[11.5px] text-[var(--app-text-dim)]">Signatures are verified before an event is logged. Repeat deliveries of an already processed event are acknowledged and skipped. Raw payloads and secrets are never stored.</p>
    </div>
  );
}

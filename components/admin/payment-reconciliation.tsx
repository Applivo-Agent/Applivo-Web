"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, RefreshCw, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { PageHeader } from "./ui/page-header";
import { KpiStrip, type KpiItem } from "./ui/kpi-strip";
import { CopyId } from "./ui/copy-id";
import { SegmentedControl } from "./ui/segmented-control";
import { card, inr, Pill, StateMessage, td, th, when, type Tone } from "./billing/shared";

type Verdict = "in_sync" | "needs_confirmation" | "needs_refund_mark" | "conflict" | "no_remote_attempt" | "unverifiable";
interface Row {
  payment_id: string; user_email: string | null; razorpay_order_id: string; local_status: string; local_display?: string; amount_paise: number;
  created_at: string | null; remote_status?: string | null; remote_payment_id?: string | null; remote_amount_paise?: number | null;
  remote_method?: string | null; remote_attempts?: number; verdict: Verdict; note: string;
}
interface Unmatched { remote_payment_id?: string; order_id?: string; status?: string; amount_paise?: number; method?: string; email?: string; created_at?: string | null; error?: string }
interface Report { days: number; checked: number; truncated: boolean; counts: Record<string, number>; rows: Row[]; unmatched_remote: Unmatched[]; checked_at: string }

const VERDICT: Record<Verdict, { label: string; tone: Tone; rank: number }> = {
  conflict: { label: "Conflict: review", tone: "danger", rank: 0 },
  needs_confirmation: { label: "Paid at Razorpay, not confirmed here", tone: "warning", rank: 1 },
  needs_refund_mark: { label: "Refunded at Razorpay, not marked here", tone: "warning", rank: 2 },
  unverifiable: { label: "Could not check", tone: "neutral", rank: 3 },
  no_remote_attempt: { label: "No payment attempt at Razorpay", tone: "neutral", rank: 4 },
  in_sync: { label: "Matched", tone: "success", rank: 5 },
};
const csvCell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""').replace(/^([=+\-@\t\r])/, "'$1")}"`;

export function PaymentReconciliation() {
  const [days, setDays] = useState(30);
  const [run, setRun] = useState(0);
  const [filter, setFilter] = useState<"all" | "attention">("all");

  const q = useQuery({
    queryKey: ["admin-pay-recon", run, days],
    queryFn: () => api.get<Report>("/admin/payments-reconciliation", { params: { days, limit: 25 }, timeout: 120_000 }).then((r) => r.data),
    enabled: run > 0, staleTime: Infinity, retry: false,
  });
  const d = q.data;
  const queryClient = useQueryClient();
  const recover = useMutation({
    mutationFn: () => api.post<{ added: number; refunds_marked: number; failed: number }>("/admin/payments-reconciliation/trial-payments", null, { timeout: 120_000 }).then((r) => r.data),
    onSuccess: (r) => {
      const text = `${r.added} trial payment(s) added, ${r.refunds_marked} refund(s) marked${r.failed ? `, ${r.failed} could not be checked` : ""}.`;
      if (r.failed) toast.warning(text); else toast.success(text);
      queryClient.invalidateQueries();
      setRun((n) => n + 1);
    },
    onError: (e) => toast.error(getErrorMessage(e, "Could not add the trial payments")),
  });
  const c = d?.counts ?? {};
  const attention = (c.conflict ?? 0) + (c.needs_confirmation ?? 0) + (c.needs_refund_mark ?? 0);
  const unresolved = (c.unverifiable ?? 0);
  const unmatchedList = (d?.unmatched_remote ?? []).filter((u) => !u.error);
  const missedTrials = unmatchedList.filter((u) => u.amount_paise === 500 && ["captured", "refunded", "authorized"].includes(u.status ?? "")).length;
  const unmatchedError = d?.unmatched_remote?.find((u) => u.error)?.error;

  const rows = useMemo(() => {
    const all = [...(d?.rows ?? [])].sort((a, b) => VERDICT[a.verdict].rank - VERDICT[b.verdict].rank);
    return filter === "attention" ? all.filter((r) => !["in_sync", "no_remote_attempt"].includes(r.verdict)) : all;
  }, [d, filter]);

  const exportCsv = () => {
    if (!d) return;
    const out = [["Payment ID", "User", "Order ID", "Local status", "Remote status", "Remote payment ID", "Amount (INR)", "Verdict", "Note"],
      ...d.rows.map((r) => [r.payment_id, r.user_email, r.razorpay_order_id, r.local_status, r.remote_status ?? "", r.remote_payment_id ?? "", r.amount_paise / 100, VERDICT[r.verdict].label, r.note])]
      .map((r) => r.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([out], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = `reconciliation-${days}d-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(url);
  };

  const kpis: KpiItem[] = d ? [
    { label: "Checked", value: String(d.checked), sub: d.truncated ? `latest ${d.checked} of more` : `last ${d.days} days`,
      tooltip: "Local orders with a Razorpay order ID queried during this audit run" },
    { label: "Matched", value: String(c.in_sync ?? 0), tone: "good", sub: "verified payment attempts",
      tooltip: "Orders where an upstream payment was attempted and both local and Razorpay states agree" },
    { label: "Needs review", value: String(attention), tone: attention ? "bad" : undefined, sub: "conflicts and unconfirmed",
      tooltip: "Orders where local status diverges from Razorpay or a paid order lacks local confirmation" },
    { label: "Abandoned / No Attempt", value: String(c.no_remote_attempt ?? 0), sub: "no payment attempt upstream",
      tooltip: "Checkout sessions where the user never submitted payment details at Razorpay" },
    { label: "Unresolved", value: String(unresolved), tone: unresolved ? "warn" : undefined, sub: "could not reach Razorpay",
      tooltip: "Orders where the Razorpay API probe timed out or returned an error" },
    { label: "Unknown at Razorpay", value: unmatchedError ? "—" : String(unmatchedList.length), sub: unmatchedError ? "check failed" : "remote payments without local order", tone: unmatchedList.length ? "warn" : undefined,
      tooltip: "Payments recorded at Razorpay that do not correspond to any known local checkout order" },
  ] : [];

  return (
    <div className="space-y-3 animate-in fade-in duration-150">
      <PageHeader
        title="Reconciliation"
        description="Compares recent local orders with Razorpay by order ID. Read-only: nothing is changed by this check."
        className="mb-0"
        toolbar={
          <>
            <SegmentedControl options={[{ label: "7D", value: "7" }, { label: "30D", value: "30" }, { label: "90D", value: "90" }, { label: "180D", value: "180" }]}
              value={String(days)} onChange={(v) => { setDays(Number(v)); }} />
            {d && <button onClick={exportCsv} className="app-btn"><Download className="h-3.5 w-3.5" />Export CSV</button>}
            <button disabled={q.isFetching} onClick={() => setRun((n) => n + 1)} className="app-btn app-btn-accent disabled:opacity-50">
              <RefreshCw className={cn("h-3.5 w-3.5", q.isFetching && "animate-spin")} />{q.isFetching ? "Checking Razorpay…" : d ? "Run again" : "Run check"}
            </button>
          </>
        }
      />

      {run === 0 && (
        <StateMessage kind="empty" title="No check has been run yet"
          detail={`Choose a period and run the check. It reads up to 25 recent orders and the latest Razorpay payments (about ${days} days) and reports where they disagree. It takes a few seconds.`}
          action={<button onClick={() => setRun(1)} className="app-btn app-btn-accent"><ShieldCheck className="h-3.5 w-3.5" />Run read-only check</button>} />
      )}

      {run > 0 && q.isFetching && !d && (
        <div className={cn(card, "p-4 space-y-2")} aria-busy="true" aria-label="Checking Razorpay">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-8 rounded-md bg-white/[0.04] animate-pulse" />)}
          <p className="text-[11px] text-[var(--app-text-dim)]">Asking Razorpay about each order…</p>
        </div>
      )}

      {q.isError && (
        <StateMessage kind="error" title="The check could not be completed" detail={getErrorMessage(q.error, "Reconciliation failed")}
          action={<button onClick={() => setRun((n) => n + 1)} className="app-btn">Try again</button>} />
      )}

      {d && (
        <>
          <KpiStrip items={kpis} columns={6} />
          {d.checked === 0 ? (
            <StateMessage kind="empty" title="No orders to check" detail={`There are no local orders with a Razorpay order ID in the last ${d.days} days.`} />
          ) : attention === 0 && unresolved === 0 ? (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3.5 py-2.5 text-[12px] text-emerald-200">
              {c.in_sync ? `All ${c.in_sync} payment-backed orders match Razorpay records. ` : ""}
              {(c.no_remote_attempt ?? 0) > 0 ? (
                <span>
                  {c.no_remote_attempt === d.checked ? "All " : ""}{c.no_remote_attempt} checked order(s) had no upstream payment attempt at Razorpay (abandoned at checkout before payment). Since zero remote payments occurred, no discrepancies exist.
                </span>
              ) : "All orders agree with Razorpay."} Checked {when(d.checked_at)}.
            </div>
          ) : (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-3.5 py-2.5 text-[12px] text-amber-200">
              {attention} order(s) need review{unresolved ? ` and ${unresolved} could not be checked` : ""}. Open a payment to verify it and apply any fix there; this page never changes data.
            </div>
          )}

          {d.checked > 0 && (
            <div className={cn(card, "overflow-hidden")}>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <h3 className="text-[13px] font-semibold text-white">Orders</h3>
                <SegmentedControl options={[{ label: "All", value: "all" }, { label: "Needs attention", value: "attention" }]} value={filter} onChange={(v) => setFilter(v as "all" | "attention")} />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="border-y border-[var(--app-border)]"><tr>
                    <th className={th}>User / payment</th><th className={th}>Order ID</th><th className={th}>Local</th><th className={th}>Razorpay</th>
                    <th className={`${th} text-right`}>Amount</th><th className={th}>Result</th><th className={`${th} text-right`}>Action</th>
                  </tr></thead>
                  <tbody className="divide-y divide-[var(--app-border)]">
                    {rows.length === 0 && <tr><td colSpan={7} className="px-3 py-8 text-center text-[12px] text-[var(--app-text-dim)]">Nothing needs attention</td></tr>}
                    {rows.map((r) => {
                      const v = VERDICT[r.verdict];
                      return (
                        <tr key={r.payment_id} className="hover:bg-white/[0.02]">
                          <td className={td}><Link href={`/admin/payments/detail/?id=${r.payment_id}`} className="hover:underline block max-w-[200px] truncate">{r.user_email || "system"}</Link><CopyId id={r.payment_id} /></td>
                          <td className={td}><CopyId id={r.razorpay_order_id} /></td>
                          <td className={td}>{r.local_display ?? r.local_status}</td>
                          <td className={td}>{r.remote_status ? <>{r.remote_status}{r.remote_method ? ` · ${r.remote_method}` : ""}</> : <span className="text-[var(--app-text-dim)]">no attempt</span>}</td>
                          <td className={`${td} text-right tabular-nums`}>{inr(r.amount_paise)}</td>
                          <td className={td}><Pill tone={v.tone} title={r.note}>{v.label}</Pill></td>
                          <td className={`${td} text-right`}><Link href={`/admin/payments/detail/?id=${r.payment_id}`} className="app-btn">Review</Link></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {(unmatchedList.length > 0 || unmatchedError) && (
            <div className={cn(card, "overflow-hidden")}>
              <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5">
                <div><h3 className="text-[13px] font-semibold text-white">Payments at Razorpay with no local order</h3>
                  <p className="text-[11px] text-[var(--app-text-dim)]">Latest 100 Razorpay payments in the period that match no local order or payment ID.</p></div>
                {missedTrials > 0 && (
                  <button onClick={() => recover.mutate()} disabled={recover.isPending} className="app-btn disabled:opacity-50"
                    title="Finds the ₹5 payments of trials started in the last 14 days by customer ID, adds them and emails each invoice">
                    {recover.isPending ? "Adding…" : "Add missing trial payments"}
                  </button>
                )}
              </div>
              {unmatchedError ? <p className="px-3.5 pb-3 text-[12px] text-rose-300">Could not fetch Razorpay payments: {unmatchedError}</p> : (
                <div className="overflow-x-auto"><table className="w-full text-left">
                  <thead className="border-y border-[var(--app-border)]"><tr><th className={th}>Payment</th><th className={th}>Order</th><th className={th}>Status</th><th className={th}>Method</th><th className={th}>Email</th><th className={`${th} text-right`}>Amount</th><th className={th}>Created (UTC)</th></tr></thead>
                  <tbody className="divide-y divide-[var(--app-border)]">
                    {unmatchedList.map((u) => (
                      <tr key={u.remote_payment_id}><td className={td}><CopyId id={u.remote_payment_id} /></td><td className={td}><CopyId id={u.order_id} /></td><td className={td}>{u.status}</td>
                        <td className={td}>{u.method ?? "—"}</td><td className={td}>{u.email ?? "—"}</td><td className={`${td} text-right tabular-nums`}>{inr(u.amount_paise)}</td><td className={td}>{when(u.created_at)}</td></tr>
                    ))}
                  </tbody></table></div>
              )}
            </div>
          )}
          <p className="text-[11px] text-[var(--app-text-dim)]">Checked {when(d.checked_at)}. Matching uses Razorpay order IDs only, never amounts or times.</p>
        </>
      )}
    </div>
  );
}

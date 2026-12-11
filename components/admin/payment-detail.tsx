"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle, ArrowLeft, Download, Loader2, RefreshCw,
  DollarSign
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { Card, CardHeader } from "./ui/card";
import { StatusChip } from "./ui/status-chip";
import { CopyId } from "./ui/copy-id";
import { Timeline, type TimelineItem } from "./ui/timeline";
import { ConfirmDialog } from "./ui/confirm-dialog";

interface Detail {
  id: string;
  user_id: string;
  user_email: string | null;
  amount_paise: number;
  currency: string;
  status: string;
  display_status?: { key: string; label: string; hint: string | null };
  created_at?: string;
  updated_at?: string;
  plan: string | null;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  subscription: { id: string; plan: string; status: string; start_date: string | null; end_date: string | null } | null;
  refund: { id: string | null; amount_paise: number | null; at: string | null; reason: string | null } | null;
  invoice_file_available: boolean;
  can_refund: boolean;
  timeline: { event: string; at: string | null; detail: string | null; note?: string | null }[];
  warnings: string[];
}
interface Recon {
  local_status: string;
  remote_status: string | null;
  mismatch: boolean;
  applied: string | null;
  message: string;
}

const inr = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN")}`;
const when = (v: string | null) => (v ? new Date(v).toLocaleString() : "time not recorded");
const titleCase = (v: string) => v.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

export function PaymentDetail({ paymentId, embedded = false }: { paymentId: string; embedded?: boolean }) {
  const qc = useQueryClient();
  const [refundOpen, setRefundOpen] = useState(false);

  const q = useQuery({
    queryKey: ["admin-payment", paymentId],
    queryFn: () => api.get<Detail>(`/admin/payments/${paymentId}`).then((r) => r.data),
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-payment", paymentId] });

  const reconcile = useMutation({
    mutationFn: (apply: boolean) =>
      api.post<Recon>(`/admin/payments/${paymentId}/reconcile`, null, { params: { apply } }).then((r) => r.data),
    onSuccess: (r, apply) => {
      if (apply && r.applied) toast.success(`Applied fix: ${r.applied.replace(/_/g, " ")}`);
      else if (r.mismatch && !apply && confirm(`${r.message}\n\nApply the fix now?`)) reconcile.mutate(true);
      else toast.message(r.message);
      refresh();
    },
    onError: (e) => toast.error(getErrorMessage(e, "Reconciliation failed")),
  });

  const refund = useMutation({
    mutationFn: (reason: string) =>
      api.post(`/admin/payments/${paymentId}/refund`, { reason, cancel_subscription: true }),
    onSuccess: () => {
      toast.success("Refund issued and active subscription cancelled");
      refresh();
    },
    onError: (e) => toast.error(getErrorMessage(e, "Refund failed")),
  });

  const handleRefundConfirm = async (reason: string) => {
    await refund.mutateAsync(reason);
  };

  const downloadInvoice = async () => {
    try {
      const res = await api.get(`/admin/payments/${paymentId}/invoice`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${paymentId.slice(0, 8)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Invoice PDF downloaded");
    } catch (e) {
      toast.error(getErrorMessage(e, "Invoice PDF unavailable"));
    }
  };

  if (q.isLoading) {
    return (
      <div className="py-20 text-center text-zinc-500">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-zinc-500" />
        <p className="text-[13px]">Loading payment details...</p>
      </div>
    );
  }

  if (q.isError || !q.data) {
    return (
      <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[13px]">
        {getErrorMessage(q.error, "Payment not found")}
      </div>
    );
  }

  const d = q.data;
  const isCaptured = ["captured", "success"].includes(d.status.toLowerCase());
  const isFailed = d.status.toLowerCase() === "failed";
  const isRefunded = d.status.toLowerCase() === "refunded";

  // Build timeline items
  const timelineItems: TimelineItem[] = d.timeline.map((item, idx) => ({
    id: `tl-${idx}`,
    event: item.event,
    at: item.at,
    detail: item.detail,
    note: item.note,
    status: item.event.toLowerCase().includes("failed")
      ? "failed"
      : item.event.toLowerCase().includes("refund")
      ? "neutral"
      : "success",
  }));

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {embedded ? (
        <Link href={`/admin/payments/detail/?id=${paymentId}`} className="inline-flex items-center gap-1.5 text-[12px] text-zinc-400 hover:text-white transition-colors">
          <span>Open full page</span>
        </Link>
      ) : (
        <Link
          href="/admin/payments"
          className="inline-flex items-center gap-1.5 text-[12px] text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Payments</span>
        </Link>
      )}

      {/* Hero Transaction Card */}
      <Card className="p-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <DollarSign className="h-5 w-5" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[18px] font-semibold text-white tabular-nums tracking-tight">
                  {inr(d.amount_paise)}
                </span>
                <StatusChip
                  status={isCaptured ? "success" : isFailed ? "danger" : isRefunded ? "purple" : "warning"}
                  tone={d.display_status ? ({ paid: "success", refunded: "purple", failed: "danger", authorized: "info", pending: "warning", abandoned: "neutral" } as const)[d.display_status.key as "paid"] : undefined}
                  label={d.display_status?.label ?? titleCase(d.status)}
                />
                {d.plan && (
                  <span className="px-1.5 py-0.5 rounded text-[10.5px] font-medium bg-white/[0.04] text-zinc-300 border border-[var(--app-border-strong)]">
                    {titleCase(d.plan)}
                  </span>
                )}
              </div>
              <div className="text-[12px] text-zinc-400">
                Purchased by{" "}
                <Link href={`/admin/users/detail/?id=${d.user_id}`} className="text-white hover:underline font-medium">
                  {d.user_email}
                </Link>
              </div>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            {d.invoice_file_available && (
              <button
                onClick={downloadInvoice}
                className="flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white border border-white/10 text-[11.5px] font-medium transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Invoice PDF</span>
              </button>
            )}

            <button
              onClick={() => reconcile.mutate(false)}
              disabled={reconcile.isPending}
              className="flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-white/[0.04] border border-[var(--app-border-strong)] text-zinc-200 hover:bg-white/[0.08] text-[11.5px] font-medium transition-colors disabled:opacity-50"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", reconcile.isPending && "animate-spin")} />
              <span>Verify at Razorpay</span>
            </button>

            {d.can_refund && (
              <button
                onClick={() => setRefundOpen(true)}
                className="h-7 px-2.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 text-[11.5px] font-medium transition-colors"
              >
                Issue Refund
              </button>
            )}
          </div>
        </div>

        {/* Warnings callout */}
        {d.warnings && d.warnings.length > 0 && (
          <div className="mt-3 p-2.5 rounded-lg bg-amber-500/[0.08] border border-amber-500/20 text-amber-200 text-[11.5px] space-y-1">
            {d.warnings.map((w, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Grid: Identifiers (Left) + Vertical Transaction Timeline (Right) */}
      <div className={cn("grid grid-cols-1 gap-4", !embedded && "lg:grid-cols-2")}>
        {/* Payment Identifiers Card */}
        <Card>
          <CardHeader title="Payment Identifiers" description="Local and remote Razorpay order mappings" />

          <div className="space-y-2 mt-2 text-[12px]">
            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] flex items-center justify-between">
              <span className="text-zinc-500 font-medium text-[11.5px]">Internal Payment ID</span>
              <CopyId id={d.id} />
            </div>

            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] flex items-center justify-between">
              <span className="text-zinc-500 font-medium text-[11.5px]">Razorpay Order ID</span>
              <CopyId id={d.razorpay_order_id || "none"} />
            </div>

            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] flex items-center justify-between">
              <span className="text-zinc-500 font-medium text-[11.5px]">Razorpay Payment ID</span>
              <CopyId id={d.razorpay_payment_id || "none"} />
            </div>

            {d.subscription && (
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 font-medium text-[11.5px]">Linked Subscription</span>
                  <StatusChip
                    status={d.subscription.status === "active" ? "active" : "neutral"}
                    label={titleCase(d.subscription.status)}
                  />
                </div>
                <div className="pt-0.5">
                  <CopyId id={d.subscription.id} />
                </div>
              </div>
            )}

            {d.refund && (
              <div className="p-2.5 rounded-lg bg-white/[0.03] border border-[var(--app-border-strong)] space-y-0.5">
                <span className="font-semibold text-zinc-200 text-[11.5px]">Refund Record</span>
                <div className="text-white tabular-nums text-[13px]">{inr(d.refund.amount_paise ?? 0)} refunded</div>
                <div className="text-[11px] text-zinc-400">
                  {when(d.refund.at)} · reason: &ldquo;{d.refund.reason || "Manual refund"}&rdquo;
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Vertical Transaction Timeline */}
        <Card>
          <CardHeader
            title="Transaction Event Timeline"
            description="Chronological record of gateway lifecycle states"
          />

          <div className="mt-3 pt-1">
            <Timeline items={timelineItems} />
          </div>
        </Card>
      </div>

      {/* Refund Confirm Dialog */}
      <ConfirmDialog
        open={refundOpen}
        onClose={() => setRefundOpen(false)}
        title={`Refund ${inr(d.amount_paise)} to ${d.user_email}`}
        description="This will issue an upstream refund at Razorpay and immediately cancel their active subscription. An audited reason is required."
        requireReason={true}
        destructive={true}
        onConfirm={handleRefundConfirm}
      />
    </div>
  );
}

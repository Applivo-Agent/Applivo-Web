"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  DollarSign,
  
  ExternalLink,
  Wallet,
  ShieldCheck,
  Send,
  Building2,
  Copy,
  Check,
  RotateCw,
} from "lucide-react";

import { adminReferralsApi } from "@/lib/api";
import { getErrorMessage, cn } from "@/lib/utils";
import { PageHeader } from "../ui/page-header";
import { Drawer } from "../ui/drawer";
import { CopyId } from "../ui/copy-id";
import { card, Pill, StateMessage, th, td, when, type Tone } from "./shared";
import { SearchInput } from "../ui/search-input";

const STATUS_TONES: Record<string, Tone> = {
  pending_review: "warning",
  approved: "info",
  paid: "success",
  rejected: "danger",
  reversed: "purple",
};

const STATUS_LABELS: Record<string, string> = {
  pending_review: "Pending Review",
  approved: "Approved",
  paid: "Paid",
  rejected: "Rejected",
  reversed: "Reversed",
};

export function ReferralManagement() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState<number>(0);
  const [selectedRewardId, setSelectedRewardId] = useState<string | null>(null);

  // Modals
  const [rejectModal, setRejectModal] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });
  const [rejectReason, setRejectReason] = useState("");
  const [rejectNotes, setRejectNotes] = useState("");

  const [markPaidModal, setMarkPaidModal] = useState<{ open: boolean; id: string | null; destination?: string; amount?: number }>({
    open: false,
    id: null,
  });
  const [paymentReference, setPaymentReference] = useState("");
  const [payoutMethod, setPayoutMethod] = useState("UPI");
  const [payoutNotes, setPayoutNotes] = useState("");

  // Queries
  const overviewQuery = useQuery({
    queryKey: ["admin-referrals-overview"],
    queryFn: () => adminReferralsApi.getOverview().then((r) => r.data),
    staleTime: 30_000,
  });

  const listQuery = useQuery({
    queryKey: ["admin-referrals-list", statusFilter, search, page],
    queryFn: () =>
      adminReferralsApi
        .listRewards({
          status: statusFilter === "all" ? undefined : statusFilter,
          search: search || undefined,
          page,
          page_size: 25,
        })
        .then((r) => r.data),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const detailQuery = useQuery({
    queryKey: ["admin-referral-detail", selectedRewardId],
    queryFn: () => (selectedRewardId ? adminReferralsApi.getReward(selectedRewardId).then((r) => r.data) : null),
    enabled: !!selectedRewardId,
  });

  // Mutations
  const approveMutation = useMutation({
    mutationFn: (id: string) => adminReferralsApi.approveReward(id),
    onSuccess: () => {
      toast.success("Referral reward approved successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-referrals"] });
      queryClient.invalidateQueries({ queryKey: ["admin-referrals-overview"] });
      queryClient.invalidateQueries({ queryKey: ["admin-referrals-list"] });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to approve reward"));
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason, notes }: { id: string; reason: string; notes?: string }) =>
      adminReferralsApi.rejectReward(id, { reason, notes }),
    onSuccess: () => {
      toast.success("Referral reward rejected");
      setRejectModal({ open: false, id: null });
      setRejectReason("");
      setRejectNotes("");
      queryClient.invalidateQueries({ queryKey: ["admin-referrals"] });
      queryClient.invalidateQueries({ queryKey: ["admin-referrals-overview"] });
      queryClient.invalidateQueries({ queryKey: ["admin-referrals-list"] });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to reject reward"));
    },
  });

  const markPaidMutation = useMutation({
    mutationFn: ({
      id,
      paymentReference,
      payoutMethod,
      notes,
    }: {
      id: string;
      paymentReference: string;
      payoutMethod: string;
      notes?: string;
    }) =>
      adminReferralsApi.markPaid(id, {
        payment_reference: paymentReference,
        payout_method: payoutMethod,
        notes,
      }),
    onSuccess: () => {
      toast.success("Referral reward marked as paid with UTR reference");
      setMarkPaidModal({ open: false, id: null });
      setPaymentReference("");
      setPayoutNotes("");
      queryClient.invalidateQueries({ queryKey: ["admin-referrals"] });
      queryClient.invalidateQueries({ queryKey: ["admin-referrals-overview"] });
      queryClient.invalidateQueries({ queryKey: ["admin-referrals-list"] });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to mark reward as paid"));
    },
  });

  const overview = overviewQuery.data;
  const items = listQuery.data?.items ?? [];
  const total = listQuery.data?.total ?? 0;

  return (
    <div className="space-y-4">
      {/* ── Page Header ── */}
      <PageHeader
        title="Referrals & Payouts"
        description="Audit qualifying referrals, inspect purchaser payments, approve rewards, and record manual ₹100 payouts with bank UTRs."
        toolbar={
          <button
            type="button"
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ["admin-referrals-overview"] });
              queryClient.invalidateQueries({ queryKey: ["admin-referrals-list"] });
            }}
            className="h-8 px-2.5 rounded-lg border border-[var(--app-border-strong)] text-[12px] text-zinc-300 hover:text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        }
      />

      {/* ── Metric Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className={cn(card, "p-4 space-y-1")}>
          <span className="text-[12px] text-zinc-400">Pending Review</span>
          <p className="text-[22px] font-bold text-amber-300 tabular-nums">
            {overview?.pending_count ?? 0}
          </p>
          <span className="text-[11px] text-zinc-400">
            ₹{overview?.pending_amount_inr?.toFixed(0) ?? "0"} awaiting approval
          </span>
        </div>

        <div className={cn(card, "p-4 space-y-1")}>
          <span className="text-[12px] text-zinc-400">Approved (Ready to Pay)</span>
          <p className="text-[22px] font-bold text-sky-300 tabular-nums">
            {overview?.approved_count ?? 0}
          </p>
          <span className="text-[11px] text-zinc-400">
            ₹{overview?.approved_amount_inr?.toFixed(0) ?? "0"} pending transfer
          </span>
        </div>

        <div className={cn(card, "p-4 space-y-1")}>
          <span className="text-[12px] text-zinc-400">Total Paid Out</span>
          <p className="text-[22px] font-bold text-emerald-400 tabular-nums">
            ₹{overview?.paid_amount_inr?.toFixed(0) ?? "0"}
          </p>
          <span className="text-[11px] text-emerald-400/80">
            {overview?.paid_count ?? 0} completed payouts
          </span>
        </div>

        <div className={cn(card, "p-4 space-y-1")}>
          <span className="text-[12px] text-zinc-400">Total Attributions</span>
          <p className="text-[22px] font-bold text-white tabular-nums">
            {overview?.total_referrals ?? 0}
          </p>
          <span className="text-[11px] text-zinc-400">
            {overview?.rejected_count ?? 0} rejected · {overview?.reversed_count ?? 0} reversed
          </span>
        </div>
      </div>

      {/* ── Filters & Search Bar ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: "all", label: "All Rewards" },
            { id: "pending_review", label: `Pending Review (${overview?.pending_count ?? 0})` },
            { id: "approved", label: `Approved (${overview?.approved_count ?? 0})` },
            { id: "paid", label: "Paid" },
            { id: "rejected", label: "Rejected" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStatusFilter(tab.id);
                setPage(0);
              }}
              className={cn(
                "h-8 px-3 rounded-lg text-[12.5px] font-medium whitespace-nowrap transition-colors",
                statusFilter === tab.id
                  ? "bg-white text-black"
                  : "bg-[var(--app-card)] text-zinc-400 hover:text-white border border-[var(--app-border)]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <SearchInput
          value={search}
          onSearch={(v) => {
            setSearch(v);
            setPage(0);
          }}
          placeholder="Search email, name, UTR…"
          className="w-full sm:w-64"
        />
      </div>

      {/* ── Rewards Table ── */}
      {listQuery.isLoading ? (
        <StateMessage kind="loading" title="Loading referral records…" />
      ) : listQuery.isError ? (
        <StateMessage
          kind="error"
          title="Could not load referrals"
          detail={getErrorMessage(listQuery.error, "Database did not respond")}
        />
      ) : items.length === 0 ? (
        <StateMessage
          kind="empty"
          title="No referral rewards match the selected filter"
          detail="Qualifying paid purchases by referred accounts will appear here automatically."
        />
      ) : (
        <div className={cn(card, "overflow-x-auto")}>
          <table className="w-full text-left">
            <thead className="border-b border-[var(--app-border)]">
              <tr className="text-[11.5px] font-medium text-zinc-400">
                <th className={cn(th, "text-left")}>Created (UTC)</th>
                <th className={cn(th, "text-left")}>Referrer</th>
                <th className={cn(th, "text-left")}>Referred Customer</th>
                <th className={cn(th, "text-left")}>Purchased Plan</th>
                <th className={cn(th, "text-right")}>Reward</th>
                <th className={cn(th, "text-left")}>Payout Destination</th>
                <th className={cn(th, "text-left")}>Status</th>
                <th className={cn(th, "text-right")}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--app-border)] text-[13px]">
              {items.map((r) => (
                <tr
                  key={r.id}
                  className="hover:bg-white/[0.02] cursor-pointer transition-colors"
                  onClick={() => setSelectedRewardId(r.id)}
                >
                  <td className={cn(td, "whitespace-nowrap text-[12px] text-zinc-400")}>
                    {when(r.created_at)}
                  </td>

                  {/* Referrer */}
                  <td className={td}>
                    <div className="space-y-0.5">
                      <p className="font-medium text-white">{r.referrer.full_name}</p>
                      <p className="text-[11px] text-zinc-400 font-mono">{r.referrer.email}</p>
                      {!r.referrer.is_currently_eligible && (
                        <span className="inline-block text-[10px] text-amber-400 bg-amber-950/40 px-1.5 py-0.2 rounded border border-amber-800/40">
                          Plan Expired/Inactive
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Referred Customer */}
                  <td className={td}>
                    <div className="space-y-0.5">
                      <p className="font-medium text-white">{r.referred_user.full_name}</p>
                      <p className="text-[11px] text-zinc-400 font-mono">{r.referred_user.email}</p>
                    </div>
                  </td>

                  {/* Plan */}
                  <td className={td}>
                    <span className="font-medium text-zinc-200">
                      Applivo {r.referred_user.plan}
                    </span>
                    {r.referred_user.razorpay_payment_id && (
                      <p className="text-[10.5px] font-mono text-zinc-400">
                        {r.referred_user.razorpay_payment_id}
                      </p>
                    )}
                  </td>

                  {/* Amount */}
                  <td className={cn(td, "text-right font-bold text-white tabular-nums")}>
                    ₹{r.amount_inr.toFixed(0)}
                  </td>

                  {/* Payout Destination */}
                  <td className={td}>
                    {r.payout.destination ? (
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-mono text-zinc-300">
                          {r.payout.destination}
                        </span>
                        {r.payout.method && (
                          <span className="block text-[10px] text-zinc-400">
                            {r.payout.method}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-[11px] text-amber-400/80 italic">Not set by user</span>
                    )}
                  </td>

                  {/* Status */}
                  <td className={td}>
                    <Pill tone={STATUS_TONES[r.status] ?? "neutral"}>
                      {STATUS_LABELS[r.status] ?? r.status}
                    </Pill>
                  </td>

                  {/* Actions */}
                  <td
                    className={cn(td, "text-right whitespace-nowrap")}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      {r.status === "pending_review" && (
                        <>
                          <button
                            type="button"
                            onClick={() => approveMutation.mutate(r.id)}
                            disabled={approveMutation.isPending}
                            className="h-7 px-2.5 rounded bg-white text-[11.5px] font-semibold text-black hover:bg-zinc-200 transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectModal({ open: true, id: r.id })}
                            className="h-7 px-2 rounded border border-[var(--app-border-strong)] text-[11.5px] text-rose-300 hover:bg-rose-950/30 transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {r.status === "approved" && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMarkPaidModal({
                                open: true,
                                id: r.id,
                                destination: r.payout.destination || "Saved account",
                                amount: r.amount_inr,
                              });
                            }}
                            className="h-7 px-2.5 rounded bg-emerald-400 text-[11.5px] font-semibold text-zinc-950 hover:bg-emerald-300 transition-colors"
                          >
                            Mark Paid
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectModal({ open: true, id: r.id })}
                            className="h-7 px-2 rounded border border-[var(--app-border-strong)] text-[11.5px] text-zinc-400 hover:text-white transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {r.status === "paid" && (
                        <div className="text-right">
                          <span className="font-mono text-[11px] text-emerald-300 block">
                            UTR: {r.payout.reference}
                          </span>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > 25 && (
        <div className="flex items-center justify-between text-[12px] text-zinc-400">
          <span className="tabular-nums">{total.toLocaleString()} rewards · page {page + 1} of {Math.ceil(total / 25)}</span>
          <span className="inline-flex gap-1.5">
            <button type="button" className="app-btn disabled:opacity-40" disabled={page <= 0} onClick={() => setPage(page - 1)}>Previous</button>
            <button type="button" className="app-btn disabled:opacity-40" disabled={(page + 1) * 25 >= total} onClick={() => setPage(page + 1)}>Next</button>
          </span>
        </div>
      )}

      {/* ── Detail Drawer ── */}
      <Drawer
        open={!!selectedRewardId}
        onClose={() => setSelectedRewardId(null)}
        title="Referral Reward Inspection"
        description="Inspect qualifying purchase, referrer subscription verification, and payout audit."
      >
        {detailQuery.isLoading ? (
          <p className="text-[13px] text-zinc-400 py-6">Loading details…</p>
        ) : detailQuery.data ? (
          <div className="space-y-5 text-[13px]">
            {/* Top Stat Banner */}
            <div className="p-4 rounded-xl bg-[var(--app-nested)] border border-[var(--app-border)] flex items-center justify-between">
              <div>
                <span className="text-[11.5px] text-zinc-400">Reward Value</span>
                <p className="text-[20px] font-bold text-white">₹{detailQuery.data.amount_inr}</p>
              </div>
              <div>
                <Pill tone={STATUS_TONES[detailQuery.data.status] ?? "neutral"}>
                  {STATUS_LABELS[detailQuery.data.status] ?? detailQuery.data.status}
                </Pill>
              </div>
            </div>

            {/* Referrer Verification */}
            <div className="space-y-2">
              <h4 className="text-[12px] font-semibold uppercase tracking-wider text-zinc-400">
                1. Referrer Account &amp; Eligibility
              </h4>
              <div className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border)] space-y-2">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Name</span>
                  <span className="font-medium text-white">{detailQuery.data.referrer.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Email</span>
                  <span className="font-mono text-zinc-300">{detailQuery.data.referrer.email}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-400">Current Eligibility</span>
                  <span
                    className={cn(
                      "text-[11px] font-medium px-2 py-0.5 rounded",
                      detailQuery.data.referrer.is_currently_eligible
                        ? "bg-emerald-950/40 text-emerald-300 border border-emerald-800/40"
                        : "bg-rose-950/40 text-rose-300 border border-rose-800/40"
                    )}
                  >
                    {detailQuery.data.referrer.eligibility_reason}
                  </span>
                </div>
              </div>
            </div>

            {/* Referred Customer & Qualifying Payment */}
            <div className="space-y-2">
              <h4 className="text-[12px] font-semibold uppercase tracking-wider text-zinc-400">
                2. Referred Customer Qualifying Purchase
              </h4>
              <div className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border)] space-y-2">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Customer Name</span>
                  <span className="font-medium text-white">{detailQuery.data.referred_user.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Customer Email</span>
                  <span className="font-mono text-zinc-300">{detailQuery.data.referred_user.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Subscribed Plan</span>
                  <span className="font-medium text-white">Applivo {detailQuery.data.referred_user.plan}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Razorpay Payment ID</span>
                  <span className="font-mono text-[12px] text-zinc-300">
                    {detailQuery.data.referred_user.razorpay_payment_id || "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* Payout Details (Manual transfer destination) */}
            <div className="space-y-2">
              <h4 className="text-[12px] font-semibold uppercase tracking-wider text-zinc-400">
                3. Payout Destination (Transfer Manually)
              </h4>
              <div className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border)] space-y-2">
                {detailQuery.data.payout_profile ? (
                  <>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Type</span>
                      <span className="font-semibold text-white uppercase">
                        {detailQuery.data.payout_profile.type}
                      </span>
                    </div>
                    {detailQuery.data.payout_profile.type === "upi" ? (
                      <div className="flex justify-between items-center">
                        <span className="text-zinc-400">UPI ID</span>
                        <span className="font-mono font-bold text-emerald-300 text-[14px]">
                          {detailQuery.data.payout_profile.upi_id}
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Holder Name</span>
                          <span className="text-white">
                            {detailQuery.data.payout_profile.account_holder_name}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Account Number</span>
                          <span className="font-mono font-bold text-white text-[14px]">
                            {detailQuery.data.payout_profile.account_number}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">IFSC Code</span>
                          <span className="font-mono text-zinc-200">
                            {detailQuery.data.payout_profile.ifsc_code}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Bank</span>
                          <span className="text-zinc-300">
                            {detailQuery.data.payout_profile.bank_name || "Bank"}
                          </span>
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <p className="text-[12px] text-amber-400 italic">
                    The referrer has not configured their payout profile yet.
                  </p>
                )}
              </div>
            </div>

            {/* Audit & Timeline */}
            <div className="space-y-2">
              <h4 className="text-[12px] font-semibold uppercase tracking-wider text-zinc-400">
                4. Audit &amp; Lifecycle
              </h4>
              <div className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border)] space-y-2 text-[12px]">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Created At</span>
                  <span className="text-zinc-300">{when(detailQuery.data.created_at)}</span>
                </div>
                {detailQuery.data.approval?.approved_at && (
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Approved</span>
                    <span className="text-zinc-300">
                      {when(detailQuery.data.approval.approved_at)} by {detailQuery.data.approval.approved_by}
                    </span>
                  </div>
                )}
                {detailQuery.data.payout?.paid_at && (
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Paid At</span>
                    <span className="text-emerald-300 font-medium">
                      {when(detailQuery.data.payout.paid_at)} (UTR: {detailQuery.data.payout.reference})
                    </span>
                  </div>
                )}
                {detailQuery.data.rejection_reason && (
                  <div className="flex justify-between text-rose-300">
                    <span>Rejection Reason</span>
                    <span>{detailQuery.data.rejection_reason}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Drawer Actions */}
            <div className="pt-2 flex items-center gap-2">
              {detailQuery.data.status === "pending_review" && (
                <button
                  type="button"
                  onClick={() => approveMutation.mutate(detailQuery.data.id)}
                  disabled={approveMutation.isPending}
                  className="h-9 px-4 rounded-lg bg-white text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
                >
                  Approve Reward
                </button>
              )}
              {detailQuery.data.status === "approved" && (
                <button
                  type="button"
                  onClick={() =>
                    setMarkPaidModal({
                      open: true,
                      id: detailQuery.data.id,
                      destination: detailQuery.data.payout.destination,
                      amount: detailQuery.data.amount_inr,
                    })
                  }
                  className="h-9 px-4 rounded-lg bg-emerald-400 text-[13px] font-semibold text-zinc-950 hover:bg-emerald-300 transition-colors"
                >
                  Mark as Paid (Enter UTR)
                </button>
              )}
              {(detailQuery.data.status === "pending_review" || detailQuery.data.status === "approved") && (
                <button
                  type="button"
                  onClick={() => setRejectModal({ open: true, id: detailQuery.data.id })}
                  className="h-9 px-3 rounded-lg border border-[var(--app-border-strong)] text-[13px] text-rose-300 hover:bg-rose-950/30 transition-colors"
                >
                  Reject
                </button>
              )}
            </div>
          </div>
        ) : null}
      </Drawer>

      {/* ── Reject Modal ── */}
      {rejectModal.open && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-card)] p-5 max-w-md w-full space-y-4">
            <h3 className="text-[16px] font-semibold text-white">Reject Referral Reward</h3>
            <p className="text-[12.5px] text-zinc-400">
              Provide an auditable reason for rejecting this referral reward. The referrer will be notified.
            </p>
            <div className="space-y-1">
              <label className="text-[12px] font-medium text-zinc-300">Rejection Reason (Required)</label>
              <input
                type="text"
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Ineligible plan, self-referral abuse, cancelled order"
                className="w-full h-9 px-3 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border-strong)] text-[13px] text-white placeholder:text-zinc-500 outline-none focus:border-white/30"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[12px] font-medium text-zinc-300">Internal Admin Notes (Optional)</label>
              <textarea
                value={rejectNotes}
                onChange={(e) => setRejectNotes(e.target.value)}
                placeholder="Internal audit notes"
                rows={2}
                className="w-full p-2.5 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border-strong)] text-[13px] text-white placeholder:text-zinc-500 outline-none focus:border-white/30 resize-none"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectModal({ open: false, id: null })}
                className="h-8 px-3 rounded-lg text-[12.5px] text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!rejectReason.trim() || rejectMutation.isPending}
                onClick={() =>
                  rejectModal.id &&
                  rejectMutation.mutate({
                    id: rejectModal.id,
                    reason: rejectReason.trim(),
                    notes: rejectNotes.trim() || undefined,
                  })
                }
                className="h-8 px-3.5 rounded-lg bg-rose-600 text-[12.5px] font-semibold text-white hover:bg-rose-500 transition-colors disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Mark as Paid Modal ── */}
      {markPaidModal.open && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-card)] p-5 max-w-md w-full space-y-4">
            <h3 className="text-[16px] font-semibold text-white">Record Manual Payout</h3>
            <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-800/30 text-[12px] text-amber-200 leading-relaxed">
              <strong>Strict Manual Workflow:</strong> The application does not send money automatically. Ensure you have transferred the required <strong>₹{markPaidModal.amount ?? 100}</strong> reward from your bank or UPI app, then enter the bank transaction reference / UTR below.
            </div>

            <div className="space-y-1">
              <label className="text-[12px] font-medium text-zinc-300">Payout Method</label>
              <select
                value={payoutMethod}
                onChange={(e) => setPayoutMethod(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border-strong)] text-[13px] text-white outline-none focus:border-white/30"
              >
                <option value="UPI">UPI</option>
                <option value="IMPS">IMPS Bank Transfer</option>
                <option value="NEFT">NEFT Bank Transfer</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[12px] font-medium text-zinc-300">
                Bank UTR / Transaction Reference (Mandatory)
              </label>
              <input
                type="text"
                required
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                placeholder="e.g. 430291823901 or UPI/430291823901/HDFC"
                className="w-full h-9 px-3 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border-strong)] text-[13px] text-white placeholder:text-zinc-500 outline-none focus:border-white/30 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[12px] font-medium text-zinc-300">Internal Audit Notes (Optional)</label>
              <textarea
                value={payoutNotes}
                onChange={(e) => setPayoutNotes(e.target.value)}
                placeholder="Reference details or confirmation timestamp"
                rows={2}
                className="w-full p-2.5 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border-strong)] text-[13px] text-white placeholder:text-zinc-500 outline-none focus:border-white/30 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setMarkPaidModal({ open: false, id: null })}
                className="h-8 px-3 rounded-lg text-[12.5px] text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!paymentReference.trim() || markPaidMutation.isPending}
                onClick={() =>
                  markPaidModal.id &&
                  markPaidMutation.mutate({
                    id: markPaidModal.id,
                    paymentReference: paymentReference.trim(),
                    payoutMethod,
                    notes: payoutNotes.trim() || undefined,
                  })
                }
                className="h-8 px-3.5 rounded-lg bg-emerald-400 text-[12.5px] font-semibold text-zinc-950 hover:bg-emerald-300 transition-colors disabled:opacity-50"
              >
                Confirm &amp; Mark as Paid
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


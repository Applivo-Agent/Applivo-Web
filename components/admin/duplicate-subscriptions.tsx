"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, Loader2, ShieldCheck, AlertTriangle, CheckCircle2,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { Card } from "./ui/card";
import { CopyId } from "./ui/copy-id";

interface Provider {
  checked: boolean;
  error?: string;
  status?: string;
  paid_count?: number | null;
  total_count?: number | null;
  current_end?: string | null;
  charge_at?: string | null;
}
interface Sub {
  id: string;
  plan: string;
  start_date: string | null;
  end_date: string | null;
  is_trial: boolean;
  trial_end_date: string | null;
  razorpay_subscription_id: string | null;
  linked_payments: number;
  confirmed_payments: number;
  provider: Provider | null;
}
interface Group {
  user_id: string;
  user_email: string | null;
  subscriptions: Sub[];
  provider_checked: boolean;
  proposal: { keep_id: string; cancel_ids: string[]; basis: string };
}
interface Result {
  kept: string;
  all_done: boolean;
  results: { id: string; upstream: string; local: string; error?: string }[];
}

const d = (v: string | null | undefined) => (v ? new Date(v).toLocaleDateString() : "—");

export function DuplicateSubscriptions() {
  const [check, setCheck] = useState(false);
  const q = useQuery({
    queryKey: ["admin-sub-duplicates", check],
    queryFn: () =>
      api
        .get<{ groups: Group[]; extra_rows: number }>("/admin/subscriptions/duplicates", {
          params: { check_provider: check },
        })
        .then((r) => r.data),
  });

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      <Link
        href="/admin/subscriptions"
        className="inline-flex items-center gap-1.5 text-[12px] text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Subscriptions</span>
      </Link>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-white/[0.06]">
        <div>
          <h1 className="text-[length:var(--fs-title)] font-normal leading-7 text-white tracking-[-0.01em]">
            Duplicate Active Subscriptions
          </h1>
          <p className="text-[11.5px] text-zinc-500 font-normal mt-0.5">
            Resolve overlapping autopay mandates. Users should hold only one active plan.
          </p>
        </div>

        <button
          disabled={q.isFetching}
          onClick={() => setCheck(true)}
          className="flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-white/10 hover:bg-white/5 text-zinc-300 text-[11.5px] font-medium transition-colors w-fit disabled:opacity-50"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", q.isFetching && "animate-spin")} />
          <span>{check ? "Provider State Verified" : "Check Each with Razorpay"}</span>
        </button>
      </div>

      {!check && (
        <div className="px-3 py-2 rounded-lg bg-white/[0.02] border border-white/[0.06] text-[11.5px] text-zinc-400">
          Proposals below currently rely on local DB state only. Click &ldquo;Check Each with Razorpay&rdquo; above to verify live upstream payment status.
        </div>
      )}

      {q.isLoading && (
        <div className="py-16 text-center text-zinc-500">
          <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-zinc-500" />
          <p className="text-[12px]">Scanning for duplicate active subscriptions...</p>
        </div>
      )}

      {q.isError && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[13px]">
          {getErrorMessage(q.error, "Failed to load duplicate subscriptions")}
        </div>
      )}

      {q.data && q.data.groups.length === 0 && (
        <div className="py-12 text-center text-zinc-500">
          <CheckCircle2 className="h-6 w-6 text-emerald-400 mx-auto mb-1.5" />
          <p className="text-[13px] font-semibold text-white">No Duplicate Subscriptions Found</p>
          <p className="text-[11.5px] text-zinc-500 mt-0.5">Every active subscriber holds exactly one plan.</p>
        </div>
      )}

      {q.data?.groups.map((g) => (
        <GroupCard key={g.user_id + String(check)} group={g} />
      ))}
    </div>
  );
}

function GroupCard({ group }: { group: Group }) {
  const qc = useQueryClient();
  const [keep, setKeep] = useState(group.proposal.keep_id);
  const [reason, setReason] = useState("");
  const [upstream, setUpstream] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const cancelIds = group.subscriptions.filter((s) => s.id !== keep).map((s) => s.id);

  const apply = useMutation({
    mutationFn: () =>
      api
        .post<Result>(`/admin/subscriptions/duplicates/${group.user_id}/reconcile`, {
          keep_id: keep,
          cancel_ids: cancelIds,
          reason: reason.trim(),
          cancel_upstream: upstream,
        })
        .then((r) => r.data),
    onSuccess: (r) => {
      setResult(r);
      setConfirming(false);
      if (r.all_done) {
        toast.success("Duplicate subscriptions reconciled successfully");
      } else {
        toast.warning("Some rows could not be cancelled; review execution trace");
      }
      qc.invalidateQueries({ queryKey: ["admin-sub-duplicates"] });
    },
    onError: (e) => {
      setConfirming(false);
      toast.error(getErrorMessage(e, "Reconciliation failed"));
    },
  });

  return (
    <Card className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-white/[0.06]">
        <div>
          <Link
            href={`/admin/users/detail/?id=${group.user_id}`}
            className="text-[13px] font-semibold text-white hover:underline"
          >
            {group.user_email}
          </Link>
          <span className="text-[11.5px] text-zinc-500 ml-2 tabular-nums">
            ({group.subscriptions.length} active subscription rows)
          </span>
        </div>
        <div className="text-[11.5px] text-zinc-400">
          Suggested Keep: <span className="font-mono text-white font-medium">{group.proposal.keep_id.slice(0, 8)}</span> — {group.proposal.basis}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead>
            <tr className="border-b border-white/[0.06] h-8 text-[11px] font-medium text-zinc-500 normal-case">
              <th className="py-1 px-3 first:pl-0 font-medium">Keep Selection</th>
              <th className="py-1 px-3 font-medium">Subscription Row</th>
              <th className="py-1 px-3 font-medium">Razorpay Mandate ID</th>
              <th className="py-1 px-3 font-medium">Started</th>
              <th className="py-1 px-3 font-medium">Local End</th>
              <th className="py-1 px-3 font-medium">Payments</th>
              <th className="py-1 px-3 last:pr-0 font-medium">Provider Liveness</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {group.subscriptions.map((s) => (
              <tr
                key={s.id}
                className={cn(
                  "h-9 hover:bg-white/[0.02] transition-colors",
                  s.id === keep && "bg-emerald-500/[0.04]"
                )}
              >
                <td className="py-1 px-3 first:pl-0">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name={`keep-${group.user_id}`}
                      checked={keep === s.id}
                      onChange={() => setKeep(s.id)}
                      className="accent-white"
                    />
                    <span className="text-[11.5px] font-medium text-white">{s.id === keep ? "Preserve" : "Cancel"}</span>
                  </label>
                </td>
                <td className="py-1 px-3 text-zinc-300">
                  <CopyId id={s.id} />
                </td>
                <td className="py-1 px-3 text-zinc-400">
                  {s.razorpay_subscription_id ? <CopyId id={s.razorpay_subscription_id} /> : "—"}
                </td>
                <td className="py-1 px-3 tabular-nums text-zinc-400 text-[11.5px]">{d(s.start_date)}</td>
                <td className="py-1 px-3 tabular-nums text-zinc-400 text-[11.5px]">{d(s.end_date)}</td>
                <td className="py-1 px-3 tabular-nums text-zinc-300">
                  {s.confirmed_payments} / {s.linked_payments}
                </td>
                <td className="py-1 px-3 last:pr-0 text-[11.5px]">
                  {!s.provider ? (
                    <span className="text-zinc-500">Not checked</span>
                  ) : !s.provider.checked ? (
                    <span className="text-amber-400">{s.provider.error}</span>
                  ) : (
                    <span
                      className={cn(
                        s.provider.status === "active" || s.provider.status === "authenticated"
                          ? "text-emerald-400"
                          : "text-zinc-300"
                      )}
                    >
                      {s.provider.status} · {s.provider.paid_count ?? 0}/{s.provider.total_count ?? "?"} paid
                      {s.provider.charge_at ? ` · next charge ${d(s.provider.charge_at)}` : ""}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {result ? (
        <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.06] space-y-1.5 text-[11.5px]">
          <span className="font-semibold text-white">Reconciliation Outcome:</span>
          {result.results.map((r) => (
            <div
              key={r.id}
              className={cn("font-mono text-[11.5px]", r.local === "cancelled" ? "text-emerald-400" : "text-rose-400")}
            >
              {r.id.slice(0, 8)}: upstream {r.upstream}, local {r.local}
              {r.error ? ` — error: ${r.error}` : ""}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5 items-end">
            <div className="space-y-1">
              <label className="text-[11.5px] font-medium text-zinc-300">
                Audit Reason (Required for cancellation)
              </label>
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. duplicate autopay mandate from repeated signups"
                className="w-full h-7 px-2.5 rounded-lg bg-white/[0.03] border border-white/10 text-[13px] text-white outline-none focus:border-white/20"
              />
            </div>
            <label className="flex items-center gap-2 text-[11.5px] text-zinc-300 cursor-pointer select-none pb-1">
              <input
                type="checkbox"
                checked={upstream}
                onChange={(e) => setUpstream(e.target.checked)}
                className="accent-white rounded"
              />
              <span>Also cancel at Razorpay</span>
            </label>
          </div>

          {/* Preview-First Confirmation Panel */}
          {!confirming ? (
            <button
              disabled={!reason.trim()}
              onClick={() => setConfirming(true)}
              className="inline-flex items-center gap-1.5 h-7 px-3 rounded-lg bg-white text-black font-semibold text-[11.5px] hover:bg-zinc-200 transition-colors disabled:opacity-40"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Review Reconciliation Proposal…</span>
            </button>
          ) : (
            <div className="p-3 rounded-lg bg-amber-500/[0.08] border border-amber-500/30 text-[12px] text-amber-200 space-y-2.5 animate-in fade-in">
              <div className="font-semibold text-white flex items-center gap-2">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                <span>Confirm Duplicate Subscription Cancellation</span>
              </div>
              <p className="text-[11.5px] leading-relaxed">
                Will preserve active subscription <b className="font-mono text-white">{keep.slice(0, 8)}</b> and permanently cancel {cancelIds.length} duplicate subscription(s):{" "}
                <span className="font-mono text-white">{cancelIds.map((i) => i.slice(0, 8)).join(", ")}</span>.
                {upstream
                  ? " Each will be cancelled upstream at Razorpay first, then recorded locally."
                  : " Locally cancelled only; any Razorpay mandate will continue billing."}
              </p>
              {!group.provider_checked && (
                <p className="text-amber-300 text-[11px]">
                  Warning: Razorpay live state has not been verified yet. We recommend running the check first.
                </p>
              )}
              <div className="flex items-center gap-2 pt-1">
                <button
                  disabled={apply.isPending}
                  onClick={() => apply.mutate()}
                  className="h-7 px-3 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-semibold text-[11.5px] transition-colors disabled:opacity-50"
                >
                  {apply.isPending ? "Applying Reconcile..." : "Apply Cancellation"}
                </button>
                <button
                  disabled={apply.isPending}
                  onClick={() => setConfirming(false)}
                  className="h-7 px-3 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 text-[11.5px] font-medium"
                >
                  Cancel &amp; Edit
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

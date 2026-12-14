"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Gauge, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { Card, CardHeader } from "./ui/card";
import { CopyId } from "./ui/copy-id";
import { formatAdaptiveUsd } from "./ui/chart-theme";
import { budgetsQuery } from "./queries";
import { UserPicker } from "./ui/user-picker";

interface Budgets {
  day: string;
  resets_in_seconds: number;
  defaults: { user_daily_usd: number; global_daily_usd: number };
  global: { cap_usd: number; source: string; spent_usd: number; held_usd: number; remaining_usd: number };
  user_default: { cap_usd: number; source: string };
  estimated_only_usd: number;
  unpriced_attempts: number;
  top_users: { user_id: string; email: string | null; spent_usd: number; calls: number; cap_usd: number; cap_source: string }[];
  reservations: { id: string; user_id: string; amount_usd: number; purpose: string | null; age_seconds: number; stale: boolean }[];
  overrides: { scope: string; scope_id: string | null; email?: string | null; daily_usd: number; reason: string | null; updated_at: string | null }[];
  enforcement_note: string;
}

const hm = (s: number) => `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;

export function AiBudgets() {
  const qc = useQueryClient();
  const q = useQuery({
    ...budgetsQuery<Budgets>(),
    refetchInterval: 30_000,
  });

  const save = useMutation({
    mutationFn: (b: { scope: string; user_id?: string; daily_usd: number | null; reason: string }) =>
      api.put("/admin/ai/budgets/limits", b),
    onSuccess: () => {
      toast.success("AI daily spend limit updated");
      qc.invalidateQueries({ queryKey: ["admin-ai-budgets"] });
    },
    onError: (e) => toast.error(getErrorMessage(e, "Could not update limit")),
  });

  // Modal edit state
  const [editState, setEditState] = useState<{
    open: boolean;
    scope: "global" | "user_default" | "user";
    label: string;
    currentCap: number;
    userId?: string;
    isClear?: boolean;
  } | null>(null);

  const [newCapInput, setNewCapInput] = useState("");
  const [reasonInput, setReasonInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const openEditor = (
    scope: "global" | "user_default" | "user",
    label: string,
    currentCap: number,
    userId?: string,
    clear = false
  ) => {
    setEditState({
      open: true,
      scope,
      label,
      currentCap,
      userId,
      isClear: clear,
    });
    setNewCapInput(clear ? "" : String(currentCap));
    setReasonInput("");
  };

  const handleSaveLimit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editState) return;

    if (!editState.isClear) {
      const val = Number(newCapInput);
      if (!Number.isFinite(val) || val <= 0) {
        toast.error("Please enter a valid positive USD cap amount");
        return;
      }
    }

    if (!reasonInput.trim()) {
      toast.error("A reason is required and recorded in the audit log");
      return;
    }

    setSubmitting(true);
    try {
      await save.mutateAsync({
        scope: editState.scope,
        user_id: editState.userId,
        daily_usd: editState.isClear ? null : Number(newCapInput),
        reason: reasonInput.trim(),
      });
      setEditState(null);
    } catch {
      // error handled in mutation
    } finally {
      setSubmitting(false);
    }
  };

  if (q.isLoading) {
    return (
      <div className="py-20 text-center text-zinc-500">
        <Gauge className="h-8 w-8 text-zinc-600 mx-auto mb-2 animate-pulse" />
        <p className="text-[13px] font-medium text-zinc-300">Synchronizing AI budget controls...</p>
      </div>
    );
  }

  if (q.isError || !q.data) {
    return (
      <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-[13px] text-rose-300">
        {getErrorMessage(q.error, "Failed to load budgets")}
      </div>
    );
  }

  const d = q.data;
  /** Cap editor for any user, not only the ones who spent today. */
  const openUser = (userId: string, label: string) => {
    const own = d.overrides.find((o) => o.scope === "user" && o.scope_id === userId);
    openEditor("user", label, own?.daily_usd ?? d.user_default.cap_usd, userId);
  };
  const globalPct =
    d.global.cap_usd > 0
      ? Math.min(100, Math.round(((d.global.spent_usd + d.global.held_usd) / d.global.cap_usd) * 100))
      : 0;

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/[0.06]">
        <div>
          <h1 className="text-[length:var(--fs-title)] font-normal leading-7 text-white tracking-[-0.01em]">AI Budgets &amp; Controls</h1>
          <p className="text-[12px] text-zinc-400 font-normal mt-0.5">
            Applivo-funded daily spend caps for UTC day <span className="text-zinc-300 tabular-nums font-medium">{d.day}</span> (resets in {hm(d.resets_in_seconds)}).
          </p>
        </div>

        <button
          onClick={() => q.refetch()}
          className="flex items-center gap-1.5 h-8 px-3 rounded-md border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] text-zinc-300 text-[12px] font-medium transition-colors w-fit"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", q.isFetching && "animate-spin")} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Enforcement Note banner */}
      <div className="px-3 py-2 rounded-lg bg-white/[0.02] border border-white/[0.06] text-[11.5px] text-zinc-400 leading-normal">
        {d.enforcement_note}
      </div>

      {/* Cap Cards with Progress Bars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Global Daily Cap Card */}
        <Card className="flex flex-col justify-between p-3.5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-zinc-400">
                Global Daily Cap
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.05] text-zinc-400 border border-white/[0.06]">
                {d.global.source}
              </span>
            </div>

            <div className="text-[20px] font-semibold text-white tabular-nums">
              {formatAdaptiveUsd(d.global.cap_usd)}
            </div>

            {/* Progress bar */}
            <div className="h-1.5 w-full rounded-full bg-white/[0.05] overflow-hidden mt-2.5 border border-white/[0.06]">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-300",
                  globalPct > 85 ? "bg-rose-500" : globalPct > 65 ? "bg-amber-500" : "bg-emerald-500"
                )}
                style={{ width: `${globalPct}%` }}
              />
            </div>

            <div className="text-[11.5px] text-zinc-400 mt-2 tabular-nums flex justify-between">
              <span>Spent {formatAdaptiveUsd(d.global.spent_usd)}</span>
              <span>Left {formatAdaptiveUsd(d.global.remaining_usd)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 pt-2.5 border-t border-white/[0.04]">
            <button
              onClick={() => openEditor("global", "Global Daily Spend (All Users)", d.global.cap_usd)}
              className="flex-1 h-8 px-3 rounded-md bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] text-white text-[12px] font-medium border border-[var(--app-border-strong,rgba(255,255,255,0.08))] transition-colors"
            >
              Adjust Cap
            </button>
            {d.global.source === "override" && (
              <button
                onClick={() =>
                  openEditor("global", "Global Daily Spend", d.defaults.global_daily_usd, undefined, true)
                }
                className="h-8 px-3 rounded-md bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-[12px] font-medium border border-rose-500/20 transition-colors"
              >
                Reset Default
              </button>
            )}
          </div>
        </Card>

        {/* User Default Daily Cap Card */}
        <Card className="flex flex-col justify-between p-3.5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-zinc-400">
                User Default Daily Cap
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.05] text-zinc-400 border border-white/[0.06]">
                {d.user_default.source}
              </span>
            </div>

            <div className="text-[20px] font-semibold text-white tabular-nums">
              {formatAdaptiveUsd(d.user_default.cap_usd)}
            </div>

            <p className="text-[11.5px] text-zinc-400 mt-2 leading-relaxed">
              Standard ceiling enforced per individual user account unless an explicit override is registered.
            </p>
          </div>

          <div className="flex items-center gap-2 mt-4 pt-2.5 border-t border-white/[0.04]">
            <button
              onClick={() => openEditor("user_default", "Standard User Daily Cap", d.user_default.cap_usd)}
              className="flex-1 h-8 px-3 rounded-md bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] text-white text-[12px] font-medium border border-[var(--app-border-strong,rgba(255,255,255,0.08))] transition-colors"
            >
              Adjust Cap
            </button>
            {d.user_default.source === "override" && (
              <button
                onClick={() =>
                  openEditor("user_default", "Standard User Daily Cap", d.defaults.user_daily_usd, undefined, true)
                }
                className="h-8 px-3 rounded-md bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-[12px] font-medium border border-rose-500/20 transition-colors"
              >
                Reset Default
              </button>
            )}
          </div>
        </Card>

        {/* Cost Certainty Today Card */}
        <Card className="flex flex-col justify-between p-3.5">
          <div>
            <span className="text-[11px] font-medium text-zinc-400 mb-1.5 block">
              Cost Certainty &amp; Unpriced
            </span>

            <div className="text-[20px] font-semibold text-white tabular-nums">
              {d.unpriced_attempts}{" "}
              <span className="text-[12px] text-zinc-400 font-normal">unpriced calls</span>
            </div>

            <p className="text-[11.5px] text-zinc-400 mt-2 leading-relaxed">
              Estimate-only volume today is{" "}
              <span className="tabular-nums text-zinc-200">{formatAdaptiveUsd(d.estimated_only_usd)}</span>. Unpriced calls count at the reserved amount toward caps to prevent runaway spend.
            </p>
          </div>

          <div className="mt-4 pt-2.5 border-t border-white/[0.04] text-[11px] text-zinc-500">
            Reserves prevent exceeding upstream limits.
          </div>
        </Card>
      </div>

      {/* Top Spenders Table with Inline "Set Cap" */}
      <Card>
        <CardHeader
          title="Top User Spenders (Today)"
          description="Highest consumption accounts for the current UTC cycle. Search to set a cap for anyone else."
          action={
            <UserPicker
              className="w-56 sm:w-72"
              placeholder="Set a cap for any user…"
              onPick={(u) => openUser(u.id, u.email)}
            />
          }
        />

        <div className="overflow-x-auto mt-1">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-white/[0.06] h-8 text-[11.5px] font-medium text-zinc-400 normal-case">
                <th className="py-1 px-3.5 first:pl-0 font-medium">User Account</th>
                <th className="py-1 px-3 font-medium">Today&apos;s Spend</th>
                <th className="py-1 px-3 font-medium">Calls</th>
                <th className="py-1 px-3 font-medium">Active Cap</th>
                <th className="py-1 px-3.5 last:pr-0 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {d.top_users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-[13px] text-zinc-500">
                    No active user AI spend recorded yet today
                  </td>
                </tr>
              ) : (
                d.top_users.map((u) => (
                  <tr key={u.user_id} className="h-9 hover:bg-white/[0.02] transition-colors">
                    <td className="py-1 px-3.5 first:pl-0 font-medium text-white">
                      <div className="truncate max-w-[220px] text-[13px]">{u.email || u.user_id}</div>
                      <CopyId id={u.user_id} />
                    </td>
                    <td className="py-1 px-3 tabular-nums font-medium text-white">
                      {formatAdaptiveUsd(u.spent_usd)}
                    </td>
                    <td className="py-1 px-3 tabular-nums text-zinc-300">{u.calls.toLocaleString()}</td>
                    <td className="py-1 px-3 tabular-nums text-zinc-300">
                      {formatAdaptiveUsd(u.cap_usd)}
                      <span className="text-[10.5px] text-zinc-500 ml-1.5">({u.cap_source})</span>
                    </td>
                    <td className="py-1 px-3.5 last:pr-0 text-right space-x-1.5">
                      <button
                        onClick={() => openEditor("user", u.email || u.user_id, u.cap_usd, u.user_id)}
                        className="h-8 px-3 rounded-md bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] text-white text-[12px] font-medium border border-[var(--app-border-strong,rgba(255,255,255,0.08))] transition-colors"
                      >
                        Set Cap
                      </button>
                      {u.cap_source === "user override" && (
                        <button
                          onClick={() => openEditor("user", u.email || u.user_id, u.cap_usd, u.user_id, true)}
                          className="h-8 px-2.5 rounded-md bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-[12px] font-medium border border-rose-500/20 transition-colors"
                        >
                          Clear
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 2-Column: Reservations in Flight & Active Overrides */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Reservations In Flight */}
        <Card>
          <CardHeader
            title="Reservations In Flight"
            description={`${d.reservations.length} budget holds currently allocated`}
          />

          <div className="overflow-x-auto mt-1">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="border-b border-white/[0.06] h-8 text-[11.5px] font-medium text-zinc-400 normal-case">
                  <th className="py-1 px-3.5 first:pl-0 font-medium">Purpose</th>
                  <th className="py-1 px-3 font-medium">Held Amount</th>
                  <th className="py-1 px-3.5 last:pr-0 text-right font-medium">Age / State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {d.reservations.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-[13px] text-zinc-500">
                      No active reservations held
                    </td>
                  </tr>
                ) : (
                  d.reservations.map((res) => (
                    <tr key={res.id} className="h-9 hover:bg-white/[0.02] transition-colors">
                      <td className="py-1 px-3.5 first:pl-0 font-medium text-white">
                        <div className="truncate max-w-[180px] text-[13px]">{res.purpose || "Candidate inference"}</div>
                        <CopyId id={res.id} />
                      </td>
                      <td className="py-1 px-3 tabular-nums text-zinc-300 font-medium">
                        {formatAdaptiveUsd(res.amount_usd)}
                      </td>
                      <td className="py-1 px-3.5 last:pr-0 text-right tabular-nums text-[12px]">
                        <span className={cn(res.stale ? "text-amber-400 font-medium" : "text-zinc-400")}>
                          {res.age_seconds}s{res.stale ? " (stale)" : ""}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Active Overrides */}
        <Card>
          <CardHeader
            title="Active Limit Overrides"
            description="Manually overridden spending caps"
          />

          <div className="overflow-x-auto mt-1">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="border-b border-white/[0.06] h-8 text-[11.5px] font-medium text-zinc-400 normal-case">
                  <th className="py-1 px-3.5 first:pl-0 font-medium">Scope / Target</th>
                  <th className="py-1 px-3 font-medium">Daily Cap</th>
                  <th className="py-1 px-3.5 last:pr-0 text-right font-medium">Audit Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {d.overrides.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-[13px] text-zinc-500">
                      All caps currently follow configured system defaults
                    </td>
                  </tr>
                ) : (
                  d.overrides.map((ov, idx) => (
                    <tr key={idx} className="h-9 hover:bg-white/[0.02] transition-colors">
                      <td className="py-1 px-3.5 first:pl-0 font-medium text-white capitalize text-[13px]">
                        {ov.scope.replace("_", " ")}
                        {ov.scope === "user" && ov.scope_id && (
                          <span className="block normal-case">
                            <button type="button" onClick={() => openUser(ov.scope_id!, ov.email || ov.scope_id!)} className="text-[11.5px] font-normal text-zinc-400 hover:text-white underline underline-offset-2" title="Change this cap">
                              {ov.email || `${ov.scope_id.slice(0, 10)}…`}
                            </button>
                            <button type="button" onClick={() => openEditor("user", ov.email || ov.scope_id!, ov.daily_usd, ov.scope_id!, true)} className="ml-2 text-[11px] font-normal text-rose-300 hover:text-rose-200">
                              Clear
                            </button>
                          </span>
                        )}
                      </td>
                      <td className="py-1 px-3 tabular-nums text-zinc-200 font-medium">
                        {formatAdaptiveUsd(ov.daily_usd)}
                      </td>
                      <td className="py-1 px-3.5 last:pr-0 text-right text-zinc-400 italic text-[11.5px] truncate max-w-[160px]">
                        &ldquo;{ov.reason || "Manual adjustment"}&rdquo;
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Limit Adjustment Dialog */}
      {editState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-150"
          onClick={() => setEditState(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-lg border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] p-4 shadow-2xl space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h2 className="text-[13.5px] font-semibold text-white tracking-tight">
                {editState.isClear ? "Clear Spend Override" : `Adjust Daily Cap: ${editState.label}`}
              </h2>
              <p className="text-[12px] text-zinc-400 mt-0.5">
                {editState.isClear
                  ? "This will remove the custom limit and restore standard tier defaults."
                  : "Set a new maximum daily USD expenditure limit for this scope."}
              </p>
            </div>

            <form onSubmit={handleSaveLimit} className="space-y-3 pt-1">
              {!editState.isClear && (
                <div className="space-y-1">
                  <label className="text-[11.5px] font-medium text-zinc-300">
                    Daily USD Cap ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={newCapInput}
                    onChange={(e) => setNewCapInput(e.target.value)}
                    className="w-full h-8 px-3 rounded-md bg-[var(--app-nested,#18181b)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] text-white tabular-nums text-[13px] outline-none focus:border-zinc-500"
                    placeholder="e.g. 5.00"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[11.5px] font-medium text-zinc-300">
                  Audit Reason (Required)
                </label>
                <textarea
                  required
                  rows={2}
                  value={reasonInput}
                  onChange={(e) => setReasonInput(e.target.value)}
                  placeholder="Explain why this limit was modified..."
                  className="w-full p-2.5 rounded-md bg-[var(--app-nested,#18181b)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] text-white text-[13px] outline-none focus:border-zinc-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditState(null)}
                  disabled={submitting}
                  className="h-8 px-3 rounded-md text-[12px] text-zinc-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-8 px-3.5 rounded-md bg-white text-black text-[12px] font-medium hover:bg-zinc-200 transition-colors disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Save Limit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

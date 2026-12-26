"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  ArrowLeft, Loader2, Pause, Play, Gift
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { Card, CardHeader } from "./ui/card";
import { StatusChip } from "./ui/status-chip";
import { CopyId } from "./ui/copy-id";
import { UnderlineTabs } from "./ui/tabs";
import { ConfirmDialog } from "./ui/confirm-dialog";
import { formatAdaptiveUsd } from "./ui/chart-theme";
import { UserApplications, UserAudit } from "./user-detail-tabs";

interface Detail {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  is_superuser: boolean;
  created_at: string;
  last_login_at: string | null;
  plan: string | null;
  subscription_status: string | null;
  applications_count: number;
  applications_total: number;
  applications_queued?: number;
  applications_failed?: number;
  applications_skipped?: number;
  ai_credits_used: number;
  ai_credits_limit: number;
  total_tokens: number;
  profile_complete: boolean;
  ai_disabled: boolean;
  ai_disabled_reason: string | null;
  ai_disabled_until: string | null;
  profile: Record<string, unknown> | null;
  subscriptions: { id: string; plan: string; status: string; start_date: string | null; end_date: string | null }[];
  payments: {
    id: string;
    amount: number;
    status: string;
    plan: string | null;
    razorpay_order_id: string | null;
    razorpay_payment_id: string | null;
    created_at: string;
  }[];
}

const TABS = ["Overview", "AI Usage", "Subscription", "Payments", "Applications", "Audit"] as const;
const PLANS = ["STARTER", "PRO", "PREMIUM"];

interface UsageRow {
  model?: string;
  task_type?: string | null;
  calls: number;
  requests: number;
  failed_calls: number;
  input_tokens: number;
  output_tokens: number;
  cached_tokens: number;
  reasoning_tokens: number;
  reported_cost_usd: number;
  estimated_only_cost_usd: number;
  unpriced_calls: number;
}
interface Usage {
  days: number;
  totals: UsageRow;
  by_model: UsageRow[];
  by_task: UsageRow[];
}

const fmtDate = (v: string | null) => (v ? new Date(v).toLocaleString() : "—");
const inr = (paise: number) => `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
const titleCase = (v: string) => v.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

export function UserDetail({ userId }: { userId: string }) {
  const profile = useQuery({
    queryKey: ["admin-user", userId],
    queryFn: () => api.get<Detail>(`/admin/users/${userId}`).then((r) => r.data),
  });
  const d = profile.data ?? null;
  const error = profile.isError && !d ? getErrorMessage(profile.error, "Failed to load user") : null;
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState("PRO");
  const [days, setDays] = useState(30);
  const usageQ = useQuery({
    queryKey: ["admin-user-usage", userId, days],
    queryFn: () => api.get<Usage>(`/admin/users/${userId}/usage`, { params: { days } }).then((r) => r.data),
    enabled: tab === "AI Usage",
  });
  const usage = usageQ.data ?? null;
  const usageError = usageQ.isError ? getErrorMessage(usageQ.error, "Failed to load usage") : null;

  // Dialog states
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [grantPlanOpen, setGrantPlanOpen] = useState(false);
  const [grantDays, setGrantDays] = useState("30");
  const [pauseAiOpen, setPauseAiOpen] = useState(false);
  const [pauseUntil, setPauseUntil] = useState("");

  const runAction = async (fn: () => Promise<unknown>, successMsg: string) => {
    setBusy(true);
    try {
      await fn();
      toast.success(successMsg);
      await profile.refetch();
    } catch (e) {
      toast.error(getErrorMessage(e, "Action failed"));
    } finally {
      setBusy(false);
    }
  };

  const handleDeactivateConfirm = async (reason: string) => {
    if (!d) return;
    await runAction(() => api.patch(`/admin/users/${d.id}`, { is_active: false, reason }), "User deactivated");
  };

  const handleReactivate = () => {
    if (!d) return;
    runAction(() => api.patch(`/admin/users/${d.id}`, { is_active: true }), "User reactivated");
  };

  const handleChangePlan = () => {
    if (!d) return;
    if (confirm(`Change ${d.email}'s plan to ${plan}?`)) {
      runAction(
        () => api.post(`/admin/users/${d.id}/change-plan`, null, { params: { plan } }),
        `Plan updated to ${plan}`
      );
    }
  };

  const handleGrantPlanConfirm = async (reason: string) => {
    if (!d) return;
    const numDays = parseInt(grantDays, 10);
    if (!Number.isFinite(numDays) || numDays < 1 || numDays > 365) {
      toast.error("Days must be between 1 and 365");
      return;
    }
    await runAction(
      () => api.post(`/admin/users/${userId}/grant-plan`, { plan, days: numDays, reason }),
      `Granted complimentary ${plan} plan for ${numDays} days`
    );
  };

  const handlePauseAiConfirm = async (reason: string) => {
    if (!d) return;
    let untilIso: string | null = null;
    if (pauseUntil.trim()) {
      const t = new Date(pauseUntil.trim());
      if (isNaN(t.getTime())) {
        toast.error("Invalid pause date");
        return;
      }
      untilIso = t.toISOString();
    }
    await runAction(
      () => api.patch(`/admin/users/${userId}/ai-access`, { enabled: false, reason, until: untilIso }),
      "AI access paused"
    );
  };

  const handleResumeAi = () => {
    if (!d) return;
    runAction(() => api.patch(`/admin/users/${userId}/ai-access`, { enabled: true }), "AI access resumed");
  };

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[12px]">
        {error}
      </div>
    );
  }

  if (!d) {
    return (
      <div className="py-20 text-center text-zinc-500">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-zinc-500" />
        <p className="text-[12px]">Loading user profile...</p>
      </div>
    );
  }

  const initials = (d.full_name || d.email)
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("");

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Back button */}
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Users</span>
      </Link>

      {/* Header Profile Card */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Avatar & User Details */}
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-zinc-700 to-zinc-600 text-white text-[11px] font-semibold flex items-center justify-center shrink-0 border border-white/10 shadow-sm">
              {initials}
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-[16px] font-semibold leading-6 tracking-tight text-white truncate">
                  {d.full_name || d.email}
                </h1>
                <StatusChip
                  status={d.is_active ? "active" : "neutral"}
                  label={d.is_active ? "Active" : "Deactivated"}
                />
                <span className="px-1.5 py-0.5 rounded text-[11px] font-medium bg-white/[0.04] text-zinc-300 border border-[var(--app-border-strong)]">
                  {d.plan ? titleCase(d.plan) : "Free / No Plan"}
                </span>
                {d.is_superuser && (
                  <span className="px-1.5 py-0.5 rounded text-[11px] bg-white text-black font-semibold">
                    Admin
                  </span>
                )}
              </div>
              <div className="text-[12px] text-zinc-400">{d.email}</div>
              <div className="flex items-center gap-1.5 pt-0.5">
                <span className="text-[11px] text-zinc-500">ID:</span>
                <CopyId id={d.id} />
              </div>
            </div>
          </div>

          {/* Action Menu Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            {d.is_active ? (
              <button
                disabled={busy}
                onClick={() => setDeactivateOpen(true)}
                className="h-8 px-3 rounded-md border border-rose-500/30 text-rose-300 hover:bg-rose-500/10 text-[11px] font-medium transition-colors"
              >
                Deactivate
              </button>
            ) : (
              <button
                disabled={busy}
                onClick={handleReactivate}
                className="h-8 px-3 rounded-md border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10 text-[11px] font-medium transition-colors"
              >
                Reactivate
              </button>
            )}

            <div className="flex items-center gap-1.5">
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                className="h-8 px-2 rounded-md bg-[var(--app-card)] border border-[var(--app-border-strong)] text-[11px] text-zinc-200 outline-none"
              >
                {PLANS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <button
                disabled={busy}
                onClick={handleChangePlan}
                className="h-8 px-2.5 rounded-md bg-[var(--app-card)] hover:bg-white/[0.08] border border-[var(--app-border-strong)] text-white text-[11px] font-medium transition-colors"
              >
                Set Plan
              </button>
            </div>

            <button
              disabled={busy}
              onClick={() => setGrantPlanOpen(true)}
              className="flex items-center gap-1.5 h-8 px-2.5 rounded-md bg-white/[0.04] border border-[var(--app-border-strong)] text-zinc-200 hover:bg-white/[0.08] text-[11px] font-medium transition-colors"
            >
              <Gift className="h-3.5 w-3.5" />
              <span>Grant Free...</span>
            </button>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <UnderlineTabs
        tabs={TABS.map((t) => ({ id: t, label: t }))}
        active={tab}
        onChange={(t) => setTab(t as (typeof TABS)[number])}
      />

      {/* 1. Overview Sub-tab */}
      {tab === "Overview" && (
        <div className="space-y-3">
          {/* 4 Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {(() => {
              const finished = d.applications_count + (d.applications_failed ?? 0);
              const rate = finished > 0 ? ((d.applications_count / finished) * 100).toFixed(1) : null;
              const queued = d.applications_queued ?? 0;
              const failed = d.applications_failed ?? 0;
              const skipped = d.applications_skipped ?? 0;

              return (
                <div className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong)] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-zinc-400 font-medium">
                      Applications submitted
                    </span>
                    {rate !== null && (
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                        {rate}% finished rate
                      </span>
                    )}
                  </div>
                  <div className="text-[18px] font-semibold text-white tabular-nums flex items-baseline gap-2">
                    {d.applications_count}
                    <span className="text-[11px] font-normal text-zinc-500">
                      / {d.applications_total} total
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400 pt-0.5 leading-snug">
                    <span className={queued > 0 ? "text-amber-400 font-medium" : "text-zinc-400"}>
                      {queued.toLocaleString()} Queued
                    </span>
                    <span className="text-zinc-600 mx-1">·</span>
                    <span className={failed > 0 ? "text-rose-400 font-medium" : "text-zinc-400"}>
                      {failed.toLocaleString()} Failed
                    </span>
                    {skipped > 0 && (
                      <>
                        <span className="text-zinc-600 mx-1">·</span>
                        <span className="text-zinc-400">{skipped.toLocaleString()} Skipped</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })()}

            <div className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong)] space-y-0.5">
              <span className="text-[11px] text-zinc-400 font-medium">
                AI messages (month)
              </span>
              <div className="text-[18px] font-semibold text-white tabular-nums">
                {d.ai_credits_used} / {d.ai_credits_limit || "∞"}
              </div>
              <span className="text-[11px] text-zinc-500">Consumed against tier limit</span>
            </div>

            <div className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong)] space-y-0.5">
              <span className="text-[11px] text-zinc-400 font-medium">
                Lifetime AI tokens
              </span>
              <div className="text-[18px] font-semibold text-white tabular-nums">
                {d.total_tokens.toLocaleString()}
              </div>
              <span className="text-[11px] text-zinc-500">Across all provider calls</span>
            </div>

            <div className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong)] space-y-0.5">
              <span className="text-[11px] text-zinc-400 font-medium">
                Profile completeness
              </span>
              <div className="text-[18px] font-semibold text-white">
                {d.profile_complete ? "Complete" : "Incomplete"}
              </div>
              <span className="text-[11px] text-zinc-500">CV and credentials uploaded</span>
            </div>
          </div>

          {/* AI Access Control Card */}
          <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-semibold text-white">AI Engine Access:</span>
                <StatusChip
                  status={d.ai_disabled ? "danger" : "success"}
                  label={d.ai_disabled ? "Access Paused" : "Access Active"}
                />
              </div>
              <p className="text-[11px] text-zinc-400">
                {d.ai_disabled
                  ? `Reason: "${d.ai_disabled_reason ?? "Administrative hold"}"${
                      d.ai_disabled_until ? ` · Paused until ${fmtDate(d.ai_disabled_until)}` : ""
                    }`
                  : "Independent of account status; pausing halts all automated model invocations for this account."}
              </p>
            </div>

            {d.ai_disabled ? (
              <button
                disabled={busy}
                onClick={handleResumeAi}
                className="flex items-center gap-1.5 h-8 px-3 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 text-[11px] font-medium transition-colors shrink-0"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Resume AI Access</span>
              </button>
            ) : (
              <button
                disabled={busy}
                onClick={() => setPauseAiOpen(true)}
                className="flex items-center gap-1.5 h-8 px-3 rounded-md bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/10 text-[11px] font-medium transition-colors shrink-0"
              >
                <Pause className="h-3.5 w-3.5" />
                <span>Pause AI Access</span>
              </button>
            )}
          </Card>

          {/* User Details Grid */}
          <Card>
            <CardHeader title="Account Details" description="System timestamps and profile attributes" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 text-[12px]">
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] flex justify-between">
                <span className="text-zinc-500 font-medium">Joined:</span>
                <span className="text-zinc-200 tabular-nums">{fmtDate(d.created_at)}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] flex justify-between">
                <span className="text-zinc-500 font-medium">Last Login:</span>
                <span className="text-zinc-200 tabular-nums">{fmtDate(d.last_login_at)}</span>
              </div>

              {d.profile &&
                Object.entries(d.profile).map(([k, v]) => (
                  <div
                    key={k}
                    className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] flex justify-between gap-3"
                  >
                    <span className="text-zinc-500 font-medium capitalize">{k.replace(/_/g, " ")}:</span>
                    <span className="text-zinc-200 truncate max-w-[200px]">
                      {Array.isArray(v) ? v.join(", ") || "—" : String(v ?? "—")}
                    </span>
                  </div>
                ))}
            </div>
          </Card>
        </div>
      )}

      {/* 2. AI Usage Sub-tab */}
      {tab === "AI Usage" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-zinc-400">Analysis window:</span>
            <div className="flex items-center gap-2">
              <Link
                href={`/admin/ai/traces?search=${encodeURIComponent(userId)}`}
                className="h-8 px-2.5 inline-flex items-center rounded-md border border-[var(--app-border-strong)] text-[11px] text-zinc-300 hover:text-white"
              >
                View AI traces
              </Link>
              <select
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="h-8 px-2 rounded-md bg-[var(--app-card)] border border-[var(--app-border-strong)] text-white text-[11px] outline-none"
              >
                <option value={7}>Last 7 Days</option>
                <option value={30}>Last 30 Days</option>
                <option value={90}>Last 90 Days</option>
              </select>
            </div>
          </div>

          {usageError && <p className="text-[12px] text-rose-400">{usageError}</p>}
          {!usage && !usageError && (
            <div className="py-10 text-center text-zinc-500">
              <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-zinc-500" />
              <p className="text-[12px]">Compiling user usage ledger...</p>
            </div>
          )}

          {usage && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong)] space-y-0.5">
                  <span className="text-[11px] text-zinc-400 font-medium">
                    Requests made
                  </span>
                  <div className="text-[18px] font-semibold text-white tabular-nums">
                    {usage.totals.requests.toLocaleString()}
                  </div>
                  <span className="text-[11px] text-zinc-500">
                    {usage.totals.calls} attempts ({usage.totals.failed_calls} failed)
                  </span>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong)] space-y-0.5">
                  <span className="text-[11px] text-zinc-400 font-medium">
                    Tokens consumed
                  </span>
                  <div className="text-[18px] font-semibold text-white tabular-nums">
                    {(usage.totals.input_tokens + usage.totals.output_tokens).toLocaleString()}
                  </div>
                  <span className="text-[11px] text-zinc-500">
                    {usage.totals.cached_tokens.toLocaleString()} cached tokens
                  </span>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong)] space-y-0.5">
                  <span className="text-[11px] text-zinc-400 font-medium">
                    Applivo cost
                  </span>
                  <div className="text-[18px] font-semibold text-white tabular-nums">
                    {formatAdaptiveUsd(usage.totals.reported_cost_usd + usage.totals.estimated_only_cost_usd)}
                  </div>
                  <span className="text-[11px] text-zinc-500">Inference ledger spend</span>
                </div>
              </div>

              {/* By Model Table */}
              <Card>
                <CardHeader title="Usage By Model" description="Inference breakdown for this user" />
                <div className="overflow-x-auto mt-2">
                  <table className="w-full text-left text-[12px] border-collapse">
                    <thead>
                      <tr className="h-8 border-b border-white/[0.06] text-[11px] font-medium text-zinc-400">
                        <th className="py-1 px-3.5 first:pl-0 font-medium">Model</th>
                        <th className="py-1 px-3.5 font-medium">Calls</th>
                        <th className="py-1 px-3.5 font-medium">Tokens (in / out)</th>
                        <th className="py-1 px-3.5 last:pr-0 text-right font-medium">Cost</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.04]">
                      {usage.by_model.map((m) => (
                        <tr key={m.model} className="h-9 hover:bg-white/[0.02] transition-colors">
                          <td className="py-2 px-3.5 first:pl-0 font-medium text-white">{m.model}</td>
                          <td className="py-2 px-3.5 tabular-nums text-zinc-300">{m.calls}</td>
                          <td className="py-2 px-3.5 tabular-nums text-zinc-400">
                            {m.input_tokens.toLocaleString()} / {m.output_tokens.toLocaleString()}
                          </td>
                          <td className="py-2 px-3.5 last:pr-0 text-right tabular-nums text-white">
                            {formatAdaptiveUsd(m.reported_cost_usd)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}
        </div>
      )}

      {/* 3. Subscription Sub-tab */}
      {tab === "Subscription" && (
        <Card>
          <CardHeader
            title="Subscription History"
            description="Active billing agreements and past subscriptions"
          />
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left text-[12px] border-collapse">
              <thead>
                <tr className="h-8 border-b border-white/[0.06] text-[11px] font-medium text-zinc-400">
                  <th className="py-1 px-3.5 first:pl-0 font-medium">Plan tier</th>
                  <th className="py-1 px-3.5 font-medium">Status</th>
                  <th className="py-1 px-3.5 font-medium">Subscription ID</th>
                  <th className="py-1 px-3.5 font-medium">Started</th>
                  <th className="py-1 px-3.5 last:pr-0 text-right font-medium">Ended / renews</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {d.subscriptions.map((s) => (
                  <tr key={s.id} className="h-9 hover:bg-white/[0.02] transition-colors">
                    <td className="py-2 px-3.5 first:pl-0 font-medium text-white">{titleCase(s.plan)}</td>
                    <td className="py-2 px-3.5">
                      <StatusChip
                        status={s.status.toLowerCase() === "active" ? "active" : "neutral"}
                        label={titleCase(s.status)}
                      />
                    </td>
                    <td className="py-2 px-3.5 text-zinc-400">
                      <CopyId id={s.id} />
                    </td>
                    <td className="py-2 px-3.5 tabular-nums text-zinc-400">{fmtDate(s.start_date)}</td>
                    <td className="py-2 px-3.5 last:pr-0 text-right tabular-nums text-zinc-400">
                      {s.end_date ? fmtDate(s.end_date) : "Open-ended"}
                    </td>
                  </tr>
                ))}
                {d.subscriptions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-zinc-500">
                      No subscription records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* 4. Payments Sub-tab */}
      {tab === "Payments" && (
        <Card>
          <CardHeader title="Payment History" description="Transactional receipts and Razorpay orders" />
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left text-[12px] border-collapse">
              <thead>
                <tr className="h-8 border-b border-white/[0.06] text-[11px] font-medium text-zinc-400">
                  <th className="py-1 px-3.5 first:pl-0 font-medium">Amount</th>
                  <th className="py-1 px-3.5 font-medium">Plan</th>
                  <th className="py-1 px-3.5 font-medium">Status</th>
                  <th className="py-1 px-3.5 font-medium">Payment / order ID</th>
                  <th className="py-1 px-3.5 last:pr-0 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {d.payments.map((pay) => (
                  <tr key={pay.id} className="h-9 hover:bg-white/[0.02] transition-colors">
                    <td className="py-2 px-3.5 first:pl-0 font-medium text-white tabular-nums">
                      {inr(pay.amount)}
                    </td>
                    <td className="py-2 px-3.5 text-zinc-300">{pay.plan ? titleCase(pay.plan) : "—"}</td>
                    <td className="py-2 px-3.5">
                      <StatusChip
                        status={pay.status.toLowerCase() === "captured" ? "success" : "neutral"}
                        label={titleCase(pay.status)}
                      />
                    </td>
                    <td className="py-2 px-3.5">
                      <CopyId id={pay.razorpay_payment_id || pay.razorpay_order_id || pay.id} />
                    </td>
                    <td className="py-2 px-3.5 last:pr-0 text-right tabular-nums text-zinc-400">
                      {fmtDate(pay.created_at)}
                    </td>
                  </tr>
                ))}
                {d.payments.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-zinc-500">
                      No payment records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* 5. Applications Sub-tab */}
      {tab === "Applications" && <UserApplications userId={userId} />}

      {/* 6. Audit Sub-tab */}
      {tab === "Audit" && <UserAudit userId={userId} />}

      {/* Deactivate Confirm Dialog */}
      <ConfirmDialog
        open={deactivateOpen}
        onClose={() => setDeactivateOpen(false)}
        title={`Deactivate Account: ${d.email}`}
        description="The user will be immediately blocked from authenticating into Applivo until reactivated."
        requireReason={true}
        destructive={true}
        onConfirm={handleDeactivateConfirm}
      />

      {/* Grant Plan Dialog */}
      {grantPlanOpen && (
        <div
          className="fixed inset-0 !m-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in"
          onClick={() => setGrantPlanOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-card)] p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h2 className="text-[13px] font-semibold text-white">Grant Complimentary Plan</h2>
              <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                Assign a free {plan} plan to {d.email} with an explicit validity period.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const reason = (e.currentTarget.elements.namedItem("reason") as HTMLTextAreaElement).value;
                handleGrantPlanConfirm(reason);
                setGrantPlanOpen(false);
              }}
              className="space-y-3 pt-1"
            >
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-zinc-300">Duration (days, 1–365)</label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  required
                  value={grantDays}
                  onChange={(e) => setGrantDays(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md bg-[var(--app-card)] border border-[var(--app-border-strong)] text-white tabular-nums text-[12px] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-zinc-300">Audit reason (required)</label>
                <textarea
                  name="reason"
                  required
                  rows={2}
                  placeholder="Reason for granting complimentary tier..."
                  className="w-full p-2.5 rounded-md bg-[var(--app-card)] border border-[var(--app-border-strong)] text-white text-[12px] outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setGrantPlanOpen(false)}
                  className="h-8 px-3 rounded-md text-[11px] text-zinc-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-3 rounded-md bg-white text-black text-[11px] font-semibold hover:bg-zinc-200 transition-colors"
                >
                  Grant Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pause AI Dialog */}
      {pauseAiOpen && (
        <div
          className="fixed inset-0 !m-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in"
          onClick={() => setPauseAiOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-card)] p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h2 className="text-[13px] font-semibold text-white">Pause AI Access</h2>
              <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                Block {d.email} from executing automated AI model requests.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const reason = (e.currentTarget.elements.namedItem("reason") as HTMLTextAreaElement).value;
                handlePauseAiConfirm(reason);
                setPauseAiOpen(false);
              }}
              className="space-y-3 pt-1"
            >
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-zinc-300">Pause until date (optional)</label>
                <input
                  type="datetime-local"
                  value={pauseUntil}
                  onChange={(e) => setPauseUntil(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md bg-[var(--app-card)] border border-[var(--app-border-strong)] text-white tabular-nums text-[12px] outline-none"
                />
                <span className="text-[11px] text-zinc-500">Leave empty for indefinite pause</span>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-zinc-300">Audit reason (required)</label>
                <textarea
                  name="reason"
                  required
                  rows={2}
                  placeholder="Explain why AI access is being suspended..."
                  className="w-full p-2.5 rounded-md bg-[var(--app-card)] border border-[var(--app-border-strong)] text-white text-[12px] outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPauseAiOpen(false)}
                  className="h-8 px-3 rounded-md text-[11px] text-zinc-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-3 rounded-md bg-rose-500 text-white text-[11px] font-semibold hover:bg-rose-600 transition-colors"
                >
                  Pause Access
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

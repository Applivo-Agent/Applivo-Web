"use client";

import Link from "next/link";
import { SettingCard, SettingRow } from "@/components/settings/card";
import { Note, StatusDot, buttonCls, primaryBtnCls } from "@/components/settings/controls";
import { useSubscription } from "@/lib/subscription";

const day = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "—");

export function BillingSection() {
  const { subscription, quota, isActive } = useSubscription();
  const plan = subscription && subscription.plan !== "none" ? subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1) : "No plan";
  const status = (subscription?.status || "").toLowerCase();
  const tone = isActive ? "ok" : status === "cancelled" ? "warn" : "idle";

  return (
    <div>
      <SettingCard anchor="plan" title="Plan" description="Your plan, as recorded by Applivo's billing. This page only shows it; changes happen on the Subscription page.">
        <SettingRow label="Current plan"><span className="text-[13px] font-medium text-white">{plan}</span></SettingRow>
        <SettingRow label="Status"><StatusDot tone={tone} label={isActive ? "Active" : subscription ? (status ? status.replace(/_/g, " ") : "Inactive") : "No active plan"} /></SettingRow>
        {subscription && <SettingRow label={isActive ? "Renews / ends" : "Ended"}><span className="text-[13px] text-zinc-200">{day(subscription.end_date)}</span></SettingRow>}
        {subscription?.trial_days_remaining ? <SettingRow label="Trial"><span className="text-[13px] text-zinc-200">{subscription.trial_days_remaining} day{subscription.trial_days_remaining === 1 ? "" : "s"} left</span></SettingRow> : null}
        {subscription && typeof subscription.autopay_enabled === "boolean" && <SettingRow label="Autopay"><span className="text-[13px] text-zinc-200">{subscription.autopay_enabled ? "On" : "Off"}</span></SettingRow>}
      </SettingCard>

      <SettingCard anchor="usage" title="Today's usage" description="Daily application limit for your plan.">
        {quota ? (
          <SettingRow label="Applications today" description={`${quota.remaining} remaining`}><span className="text-[13px] tabular-nums text-white">{quota.used} / {quota.limit}</span></SettingRow>
        ) : <p className="text-[13px] text-zinc-400">Usage isn&apos;t available right now.</p>}
      </SettingCard>

      <SettingCard anchor="billing-manage" title="Manage" description="Upgrade, renew, cancel, and see invoices and payment history.">
        {!isActive && <div className="mb-3"><Note tone="warn">You don&apos;t have an active plan, so protected features are unavailable. You can still sign in, change settings and renew at any time.</Note></div>}
        <Link href="/subscription" className={isActive ? buttonCls : primaryBtnCls}>{isActive ? "Manage subscription" : "View plans"}</Link>
      </SettingCard>
    </div>
  );
}

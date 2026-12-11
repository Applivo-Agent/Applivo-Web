"use client";

import React from "react";
import { Users } from "lucide-react";
import type { ReferralActivity } from "@/lib/api";
import { cn } from "@/lib/utils";
import { H2, PANEL, SUB, inr } from "./ui";

interface ReferralActivityCardProps {
  activity: ReferralActivity[];
  loading: boolean;
}

// Plain-language status for each referral, and whether it is good news (solid badge) or not (outlined).
const STATUS: Record<string, { label: string; tone: "done" | "wait" | "muted" }> = {
  registered: { label: "Signed up · no plan yet", tone: "muted" },
  pending_review: { label: "In review", tone: "wait" },
  approved: { label: "Approved · payment on the way", tone: "wait" },
  paid: { label: "Paid", tone: "done" },
  rejected: { label: "Not eligible", tone: "muted" },
  reversed: { label: "Cancelled · refunded", tone: "muted" },
};

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export function ReferralActivityCard({ activity, loading }: ReferralActivityCardProps) {
  return (
    <section aria-label="Your referral history" className={cn(PANEL, "overflow-hidden")}>
      <div className="flex items-start justify-between gap-3 px-5 pb-3.5 pt-4">
        <div>
          <h2 className={H2}>Referral history</h2>
          <p className={cn(SUB, "mt-1")}>Everyone who signed up with your link, and where their reward stands.</p>
        </div>
        {activity.length > 0 && (
          <span className="shrink-0 text-[13px] text-[var(--app-text-dim)]">
            {activity.length} {activity.length === 1 ? "person" : "people"}
          </span>
        )}
      </div>

      {loading ? (
        <p className="border-t border-[var(--app-border)] px-5 py-8 text-center text-[13px] text-[var(--app-text-dim)]">Loading…</p>
      ) : activity.length === 0 ? (
        <div className="border-t border-[var(--app-border)] px-5 py-8 text-center">
          <Users className="mx-auto h-5 w-5 text-[var(--app-text-dim)]" />
          <p className="mt-2 text-[13px] font-medium text-[var(--app-text)]">No referrals yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[13px] text-[var(--app-text-dim)]">
            Share your link. People who sign up with it will show up here.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden grid-cols-[minmax(0,1fr)_120px_100px_90px_200px] gap-4 border-y border-[var(--app-border)] bg-[var(--app-nested)]/40 px-5 py-2 text-[12px] font-medium text-[var(--app-text-dim)] md:grid">
            <span>Friend</span>
            <span>Joined</span>
            <span>Plan</span>
            <span>Reward</span>
            <span>Status</span>
          </div>
          <ul className="divide-y divide-dashed divide-[var(--app-border)]">
            {activity.map((item) => {
              const st = STATUS[item.status] ?? { label: item.status, tone: "muted" as const };
              const badge = (
                <span
                  title={item.status === "rejected" ? item.rejection_reason || undefined : undefined}
                  className={cn(
                    "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[12px] font-medium",
                    st.tone === "done" && "border-transparent bg-[var(--app-text)] text-[var(--app-bg)]",
                    st.tone === "wait" && "border-[var(--app-border-strong)] text-[var(--app-text)]",
                    st.tone === "muted" && "border-[var(--app-border)] text-[var(--app-text-dim)]",
                  )}
                >
                  {st.label}
                </span>
              );
              return (
                <li key={item.id} className="px-5 py-2.5 text-[13px]">
                  {/* Phone: two lines per person */}
                  <div className="md:hidden">
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate font-medium text-[var(--app-text)]">{item.referred_name}</span>
                      {badge}
                    </div>
                    <p className="mt-1 text-[12px] text-[var(--app-text-dim)]">
                      Joined {formatDate(item.registered_at)}
                      {item.plan ? ` · ${String(item.plan).charAt(0).toUpperCase()}${String(item.plan).slice(1).toLowerCase()}` : ""}
                      {item.reward_amount_inr ? ` · ${inr(item.reward_amount_inr)}` : ""}
                      {item.payout_reference ? ` · Ref ${item.payout_reference}` : ""}
                    </p>
                  </div>
                  {/* Desktop: columns */}
                  <div className="hidden md:grid md:grid-cols-[minmax(0,1fr)_120px_100px_90px_200px] md:items-center md:gap-4">
                    <span className="truncate font-medium text-[var(--app-text)]">{item.referred_name}</span>
                    <span className="text-[var(--app-text-dim)]">{formatDate(item.registered_at)}</span>
                    <span className="capitalize text-[var(--app-text)]">
                      {item.plan ? String(item.plan).toLowerCase() : <span className="text-[var(--app-text-dim)]">—</span>}
                    </span>
                    <span className="tabular-nums text-[var(--app-text)]">
                      {item.reward_amount_inr ? inr(item.reward_amount_inr) : <span className="text-[var(--app-text-dim)]">—</span>}
                    </span>
                    <span className="min-w-0">
                      {badge}
                      {item.payout_reference && (
                        <span className="mt-1 block truncate text-[12px] text-[var(--app-text-dim)]" title={item.payout_reference}>
                          Ref: {item.payout_reference}
                        </span>
                      )}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

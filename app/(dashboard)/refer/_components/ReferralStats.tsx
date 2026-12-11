import React from "react";
import { Clock, IndianRupee, Users } from "lucide-react";
import type { ReferralOverview } from "@/lib/api";
import { PANEL, SECTION_TITLE, inr } from "./ui";

interface ReferralStatsProps {
  metrics?: ReferralOverview["metrics"];
}

export function ReferralStats({ metrics }: ReferralStatsProps) {
  const pending = metrics?.pending_review_amount_inr ?? (metrics?.pending_rewards ?? 0) * 100;
  const approved = metrics?.approved_amount_inr ?? (metrics?.approved_rewards ?? 0) * 100;
  const waitingCount = (metrics?.pending_rewards ?? 0) + (metrics?.approved_rewards ?? 0);

  const tiles = [
    {
      icon: IndianRupee,
      tint: "bg-emerald-500/10 text-emerald-500 [html.light_&]:text-emerald-600",
      value: inr(metrics?.total_earned_inr),
      label: "Total earned",
      note: `${metrics?.paid_rewards ?? 0} reward${metrics?.paid_rewards === 1 ? "" : "s"} paid`,
    },
    {
      icon: Clock,
      tint: "bg-[#5b47e0]/10 text-[#a99bff] [html.light_&]:text-[#5b47e0]",
      value: inr(pending + approved),
      label: "On the way",
      note: waitingCount ? `${metrics?.pending_rewards ?? 0} in review · ${metrics?.approved_rewards ?? 0} approved` : "Nothing waiting",
    },
    {
      icon: Users,
      tint: "bg-amber-500/10 text-amber-500 [html.light_&]:text-amber-600",
      value: String(metrics?.total_referrals ?? 0),
      label: "Friends joined",
      note: `${metrics?.paid_conversions ?? 0} bought a plan`,
    },
  ];

  return (
    <section aria-label="Summary" className="space-y-2.5">
      <h2 className={SECTION_TITLE}>Summary</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className={PANEL + " flex items-center gap-3.5 px-4 py-3.5"}>
            <div className={"flex h-9 w-9 shrink-0 items-center justify-center rounded-lg " + t.tint}>
              <t.icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] text-[var(--app-text-dim)]">{t.label}</p>
              <p className="text-[18px] font-semibold tabular-nums text-[var(--app-text)]">{t.value}</p>
              <p className="truncate text-[12px] text-[var(--app-text-dim)]">{t.note}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

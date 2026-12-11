"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { PageHeader } from "../ui/page-header";
import { Drawer } from "../ui/drawer";
import { CopyId } from "../ui/copy-id";
import { card, day, inr, Pill, StateMessage, th, td } from "./shared";

interface Plan {
  plan: string; name: string; price_paise: number; currency: string; interval: string;
  subscriptions: { total: number; by_status: Record<string, number>; active: number; trial: number };
  overlapping_active_users: number; payments: { orders: number; collected_paise: number };
  first_subscription_at: string | null; provider_plans: { id: string; created_at: string | null; interval: number }[]; provider_plan_count: number;
}
interface Catalog { plans: Plan[]; provider_error: string | null; provider_plans_total: number; note: string }

export function Plans() {
  const [open, setOpen] = useState<Plan | null>(null);
  const q = useQuery({ queryKey: ["pay-plans"], queryFn: () => api.get<Catalog>("/admin/plans").then((r) => r.data), staleTime: 60_000 });
  const d = q.data;
  return (
    <div className="space-y-3">
      <PageHeader title="Plans" description="Plan catalog with linked subscriptions and Razorpay plan objects" className="mb-0"
        toolbar={<Link href="/admin/subscriptions" className="app-btn">Subscriptions</Link>} />
      {q.isLoading && <StateMessage kind="loading" title="Loading plans…" />}
      {q.isError && <StateMessage kind="error" title="Could not load plans" detail={getErrorMessage(q.error, "Request failed")} />}
      {d?.provider_error && <p className="text-[12px] text-amber-300">Razorpay plan data is unavailable ({d.provider_error}); local figures are still shown.</p>}
      {d && (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full">
            <thead className="border-b border-[var(--app-border)]"><tr>
              <th className={`${th} text-left`}>Plan</th><th className={`${th} text-right`}>Price</th><th className={`${th} text-left`}>Billing</th>
              <th className={`${th} text-right`}>Subscriptions</th><th className={`${th} text-right`}>Active</th><th className={`${th} text-right`}>Trial</th>
              <th className={`${th} text-right`}>Collected</th><th className={`${th} text-left`}>Checks</th>
            </tr></thead>
            <tbody className="divide-y divide-[var(--app-border)]">
              {d.plans.map((p) => (
                <tr key={p.plan} className="hover:bg-white/[0.02] cursor-pointer" onClick={() => setOpen(p)}>
                  <td className={`${td} font-medium`}>{p.name}</td>
                  <td className={`${td} text-right tabular-nums`}>{inr(p.price_paise)}</td>
                  <td className={td}>Every month</td>
                  <td className={`${td} text-right tabular-nums`}>{p.subscriptions.total}</td>
                  <td className={`${td} text-right tabular-nums`}>{p.subscriptions.active}</td>
                  <td className={`${td} text-right tabular-nums`}>{p.subscriptions.trial}</td>
                  <td className={`${td} text-right tabular-nums`}>{inr(p.payments.collected_paise)}</td>
                  <td className={td}>
                    <span className="inline-flex gap-1.5">
                      {p.overlapping_active_users > 0 && <Pill tone="warning" title="Users with more than one active subscription on this plan">{p.overlapping_active_users} overlapping</Pill>}
                      {p.provider_plan_count > 1 && <Pill tone="warning" title="More than one Razorpay plan matches this plan">{p.provider_plan_count} Razorpay plans</Pill>}
                      {p.overlapping_active_users === 0 && p.provider_plan_count <= 1 && <Pill tone="success">OK</Pill>}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {d && <p className="text-[11.5px] text-[var(--app-text-dim)]">{d.note} Nothing is changed from this page.</p>}

      <Drawer open={!!open} onClose={() => setOpen(null)} title={open ? `${open.name} plan` : ""} description={open ? `${inr(open.price_paise)} every month` : undefined} width="max-w-lg">
        {open && (
          <div className="p-4 space-y-4 text-[13px]">
            <section>
              <h4 className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-zinc-300 mb-1.5">Subscriptions by status</h4>
              {Object.keys(open.subscriptions.by_status).length === 0 ? <p className="text-[var(--app-text-dim)]">No subscriptions on this plan.</p> :
                <ul className="divide-y divide-[var(--app-border)] rounded-lg border border-[var(--app-border)]">
                  {Object.entries(open.subscriptions.by_status).map(([k, n]) => <li key={k} className="flex justify-between px-3 py-1.5"><span className="capitalize">{k.replace(/_/g, " ")}</span><span className="tabular-nums">{n}</span></li>)}
                </ul>}
              {open.overlapping_active_users > 0 && <p className="mt-2 text-amber-300">{open.overlapping_active_users} user(s) hold more than one active subscription. <Link className="underline" href="/admin/subscriptions/duplicates">Review duplicates</Link></p>}
            </section>
            <section>
              <h4 className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-zinc-300 mb-1.5">Payments</h4>
              <p>{open.payments.orders} orders · {inr(open.payments.collected_paise)} collected · first subscription {day(open.first_subscription_at)}</p>
            </section>
            <section>
              <h4 className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-zinc-300 mb-1.5">Razorpay plan objects</h4>
              {open.provider_plans.length === 0 ? <p className="text-[var(--app-text-dim)]">No matching plan found in Razorpay (it is created on first checkout).</p> :
                <ul className="space-y-1.5">{open.provider_plans.map((x) => <li key={x.id} className="flex items-center justify-between"><CopyId id={x.id} truncate={false} /><span className="text-[12px] text-[var(--app-text-dim)]">created {day(x.created_at)}</span></li>)}</ul>}
              {open.provider_plan_count > 1 && <p className="mt-2 text-amber-300">Several Razorpay plans match this plan. Subscriptions may be attached to different plan IDs; nothing was changed.</p>}
            </section>
          </div>
        )}
      </Drawer>
    </div>
  );
}

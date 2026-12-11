"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { ChartPanel, KIT, TimeBars, stat } from "../ui/chart-kit";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { PageHeader } from "../ui/page-header";
import { KpiStrip, type KpiItem } from "../ui/kpi-strip";
import { SegmentedControl } from "../ui/segmented-control";
import { card, ctl, inr, StateMessage, th, td } from "./shared";

interface Bucket { count: number; amount_paise: number }
interface Overview {
  window: { since: string; until: string; days: number; plan: string | null };
  orders: number; collected: Bucket; refunded: Bucket; failed: Bucket; authorized: Bucket; pending: Bucket; abandoned: Bucket;
  disputes: { supported: boolean; reason: string };
  payment_rate_pct: number | null; payment_rate_basis: string;
  daily: { date: string; collected_paise: number; refunded_paise: number; failed: number }[];
  by_plan: { plan: string; orders: number; collected_paise: number }[];
}

export function PaymentOverview() {
  const [days, setDays] = useState(30);
  const [plan, setPlan] = useState("");
  const q = useQuery({
    queryKey: ["pay-overview", days, plan],
    queryFn: () => api.get<Overview>("/admin/payments/overview", { params: { days, plan: plan || undefined } }).then((r) => r.data),
    placeholderData: keepPreviousData, staleTime: 30_000,
  });
  const d = q.data;
  const dayStat = stat((d?.daily ?? []).map((x) => x.collected_paise / 100));
  const link = (status: string) => `/admin/payments?status=${status}`;
  const spark = (fn: (x: Overview["daily"][number]) => number) =>
    d?.daily && d.daily.length > 1 ? d.daily.map(fn) : undefined;

  const items: KpiItem[] = d ? [
    { id: "collected", label: "Collected", value: inr(d.collected.amount_paise), sub: `${d.collected.count} paid orders`, href: link("captured"), tone: "good", sparkline: spark((x) => x.collected_paise) },
    { id: "refunded", label: "Refunded", value: inr(d.refunded.amount_paise), sub: `${d.refunded.count} refunds`, href: link("refunded"), sparkline: spark((x) => x.refunded_paise) },
    { id: "failed", label: "Failed", value: String(d.failed.count), sub: d.failed.count ? `${inr(d.failed.amount_paise)} attempted` : "no failed payments", href: link("failed"), tone: d.failed.count ? "bad" : undefined, sparkline: spark((x) => x.failed) },
    { id: "unpaid", label: "Not paid", value: String(d.abandoned.count + d.pending.count + d.authorized.count),
      sub: `${d.abandoned.count} abandoned · ${d.pending.count} awaiting · ${d.authorized.count} authorized`, href: link("abandoned"), tone: d.abandoned.count ? "warn" : undefined },
    { id: "rate", label: "Payment rate", value: d.payment_rate_pct == null ? "—" : `${d.payment_rate_pct}%`, sub: "paid ÷ orders created" },
    { id: "disputes", label: "Disputes", value: "—", sub: "not synced from Razorpay" },
  ] : [];

  return (
    <div className="space-y-3">
      <PageHeader title="Payment overview" description={d ? `${d.orders} orders created in the last ${d.window.days} days · amounts in INR` : undefined}
        toolbar={<>
          <select aria-label="Plan" className={ctl} value={plan} onChange={(e) => setPlan(e.target.value)}>
            <option value="">All plans</option><option value="starter">Starter</option><option value="pro">Pro</option><option value="premium">Premium</option>
          </select>
          <SegmentedControl options={[{ label: "7D", value: "7" }, { label: "30D", value: "30" }, { label: "90D", value: "90" }, { label: "1Y", value: "365" }]}
            value={String(days)} onChange={(v) => setDays(Number(v))} />
        </>} className="mb-0" />

      {q.isError && <StateMessage kind="error" title="Could not load the payment overview" detail={getErrorMessage(q.error, "Request failed")} />}
      {q.isLoading && <StateMessage kind="loading" title="Loading payments…" />}
      {d && (
        <>
          <KpiStrip items={items} columns={6} />
          {d.abandoned.count > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-3.5 py-2 text-[13px] text-amber-200">
              <span>{d.abandoned.count} order{d.abandoned.count === 1 ? "" : "s"} ({inr(d.abandoned.amount_paise)}) were created but never paid. These are abandoned checkouts, not failures.</span>
              <Link href="/admin/payments/reconciliation" className="shrink-0 text-amber-100 underline-offset-2 hover:underline">Verify with Razorpay</Link>
            </div>
          )}
          <div className="grid gap-3 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ChartPanel title="Daily collections" subtitle="Confirmed payments and refunds, INR"
                valueLabel="Total collected"
                value={inr(d.collected.amount_paise)}
                stats={[{ label: "Avg / day", value: inr(dayStat.avg * 100) }, { label: "Best day", value: inr(dayStat.peak * 100) }]}
                series={[{ key: "Collected", name: "Collected", color: KIT.good, total: inr(d.collected.amount_paise) }, { key: "Refunded", name: "Refunded", color: KIT.violet, total: inr(d.refunded.amount_paise) }]}
                empty={!d.daily.some((x) => x.collected_paise || x.refunded_paise)} emptyText="No confirmed payments or refunds in this period" height={190}>
                {(h) => <TimeBars data={d.daily.map((x) => ({ bucket: x.date, Collected: x.collected_paise / 100, Refunded: x.refunded_paise / 100 })) as never} hidden={h}
                  xFmt={(v) => new Date(v + "T00:00:00Z").toLocaleDateString([], { month: "short", day: "numeric", timeZone: "UTC" })} yFmt={(n) => `₹${n.toLocaleString("en-IN")}`} yWidth={54}
                  valueFmt={(v) => `₹${v.toLocaleString("en-IN")}`} series={[{ key: "Collected", name: "Collected", color: KIT.good }, { key: "Refunded", name: "Refunded", color: KIT.violet }]} />}
              </ChartPanel>
            </div>
            <div className={`${card} overflow-hidden`}>
              <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-zinc-200 p-3.5 pb-2">By plan</h3>
              <table className="w-full"><thead className="border-y border-[var(--app-border)]"><tr><th className={`${th} text-left`}>Plan</th><th className={`${th} text-right`}>Orders</th><th className={`${th} text-right`}>Collected</th></tr></thead>
                <tbody className="divide-y divide-[var(--app-border)]">
                  {d.by_plan.length === 0 && <tr><td colSpan={3} className="px-3 py-6 text-center text-[13px] text-[var(--app-text-dim)]">No orders</td></tr>}
                  {d.by_plan.map((p) => <tr key={p.plan}><td className={`${td} capitalize`}>{p.plan.toLowerCase()}</td><td className={`${td} text-right tabular-nums`}>{p.orders}</td><td className={`${td} text-right tabular-nums`}>{inr(p.collected_paise)}</td></tr>)}
                </tbody></table>
            </div>
          </div>
          <p className="text-[11.5px] text-[var(--app-text-dim)]">Collected = confirmed payments (refunded ones are counted under Refunded). {d.disputes.reason}</p>
        </>
      )}
    </div>
  );
}

"use client";
import React, { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { PageHeader } from "./ui/page-header";
import { KpiStrip, type KpiItem } from "./ui/kpi-strip";
import { SegmentedControl } from "./ui/segmented-control";
import { ChartPanel, KIT, TimeArea, TimeBars, BarList, stat, type Series } from "./ui/chart-kit";
import { formatAdaptiveUsd, formatInr } from "./ui/chart-theme";

interface Cmp { current: number; previous: number; delta_pct: number | null }
interface Growth {
  window: { since: string; until: string; days: number };
  previous_daily?: { date: string; aligned_to: string; signups: number; revenue: number; refunds: number; ai_spend: number }[];
  daily: { date: string; signups: number; applications: number; submitted: number; failed: number; revenue: number; refunds: number; orders: number; paid_orders: number; ai_spend: number; ai_requests: number }[];
  comparison: Record<string, Cmp>;
  applications_by_status: { status: string; count: number }[];
  active_subscriptions_by_plan: { plan: string; count: number; mrr_paise: number }[];
  revenue_by_plan: { plan: string; revenue_paise: number; payments: number }[];
  payment_states: Record<string, number>;
  funnel: { registered: number; started_checkout: number; paid: number; note: string };
  mrr_paise: number;
}
interface Saas { mrr: number; arr: number; conversion_rate: number; churn_rate: number; total_revenue: number; paying_users: number }

const RANGES: Record<string, number> = { "7D": 7, "30D": 30, "90D": 90 };
const n0 = (n: number) => Math.round(n).toLocaleString("en-IN");
const dayTick = (iso: string) => new Date(iso + "T00:00:00Z").toLocaleDateString([], { month: "short", day: "numeric", timeZone: "UTC" });
const dayLabel = (iso: string) => new Date(iso + "T00:00:00Z").toLocaleDateString([], { weekday: "short", year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }) + " (UTC)";
const title = (s: string) => s.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

const Panel = ({ title: t, subtitle, children, right }: { title: string; subtitle?: string; children: React.ReactNode; right?: React.ReactNode }) => (
  <section className="rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] p-3.5 min-w-0">
    <header className="flex items-start justify-between gap-2 mb-3"><div><h3 className="text-[13px] font-medium text-white">{t}</h3>{subtitle && <p className="text-[11.5px] text-[var(--app-text-dim)]">{subtitle}</p>}</div>{right}</header>
    {children}
  </section>
);

export function AnalyticsTab() {
  const [range, setRange] = useState("30D");
  const [compare, setCompareState] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("compare") === "true");
  const setCompare = (on: boolean) => {
    setCompareState(on);
    const q = new URLSearchParams(window.location.search);
    if (on) q.set("compare", "true"); else q.delete("compare");
    window.history.replaceState(null, "", `${window.location.pathname}${q.toString() ? "?" + q : ""}`);
  };
  const days = RANGES[range];
  const g = useQuery({ queryKey: ["admin-growth", days], queryFn: () => api.get<Growth>("/admin/growth", { params: { days } }).then((r) => r.data), placeholderData: keepPreviousData, staleTime: 30_000 });
  const s = useQuery({ queryKey: ["admin-analytics", days], queryFn: () => api.get<Saas>("/admin/analytics", { params: { days } }).then((r) => r.data), placeholderData: keepPreviousData, staleTime: 30_000 });
  const d = g.data, sa = s.data;

  const daily = d?.daily ?? [];
  const spark = (k: keyof Growth["daily"][number]) => (daily.length > 1 ? daily.map((x) => Number(x[k])) : undefined);
  const cmp = (k: string) => d?.comparison[k];
  const rev = cmp("revenue"), usr = cmp("signups"), app = cmp("submitted"), ord = cmp("paid_orders"), ai = cmp("ai_spend");

  const kpis: KpiItem[] = d ? [
    { id: "rev", label: "Revenue", value: formatInr(rev!.current), delta: rev!.delta_pct, sparkline: spark("revenue"), sub: `${n0(cmp("paid_orders")!.current)} paid orders`, tone: "good",
      tooltip: `Confirmed payments net of refunds created within the ${d.window.days}-day window` },
    { id: "users", label: "New users", value: n0(usr!.current), delta: usr!.delta_pct, sparkline: spark("signups"), sub: `vs ${n0(usr!.previous)} previous period`,
      tooltip: `User accounts registered within the ${d.window.days}-day window (UTC)` },
    { id: "apps", label: "Applications submitted", value: n0(app!.current), delta: app!.delta_pct, sparkline: spark("submitted"), sub: `${n0(cmp("failed")!.current)} failed · ${n0(cmp("applications")!.current)} created`,
      tooltip: `Candidate submissions completed by bot among applications created within this ${d.window.days}-day window` },
    { id: "orders", label: "Checkouts started", value: n0(cmp("orders")!.current), delta: cmp("orders")!.delta_pct, sparkline: spark("orders"), sub: `${n0(ord!.current)} paid`,
      tooltip: `Checkout orders created within this ${d.window.days}-day window, including abandoned and pending orders` },
    { id: "ai", label: "AI spend", value: formatAdaptiveUsd(ai!.current), delta: ai!.delta_pct, invertDeltaTone: true, sparkline: spark("ai_spend"), sub: `${n0(cmp("ai_requests")!.current)} requests`,
      tooltip: `Applivo-funded LLM API costs recorded in usage ledger for this ${d.window.days}-day window` },
    { id: "refunds", label: "Refunds", value: formatInr(cmp("refunds")!.current), delta: cmp("refunds")!.delta_pct, invertDeltaTone: true, sparkline: spark("refunds"),
      tooltip: `Total refund amounts processed within this ${d.window.days}-day window` },
  ] : [];

  const saas: KpiItem[] = sa ? [
    { id: "mrr", label: "MRR", value: formatInr(sa.mrr * 100), sub: "active, payment-backed",
      tooltip: "Monthly Recurring Revenue from active subscriptions backed by confirmed Razorpay payments" },
    { id: "arr", label: "ARR", value: formatInr(sa.arr * 100), sub: "MRR × 12",
      tooltip: "Annualized Run Rate: Monthly Recurring Revenue multiplied by 12" },
    { id: "pay", label: "Paying customers", value: n0(sa.paying_users), sub: "unique confirmed payers, all time",
      tooltip: "Distinct users who have completed at least one confirmed payment across all time" },
    { id: "conv", label: "Conversion", value: `${sa.conversion_rate}%`, sub: "paying ÷ registered",
      tooltip: "All-time conversion rate: confirmed paying users divided by total registered accounts" },
    { id: "churn", label: "Churn (30d)", value: `${sa.churn_rate}%`, sub: "cancelled ÷ active cohort",
      tooltip: "Paid subscriptions cancelled in the last 30 days divided by the paid active + cancelled cohort" },
    { id: "all", label: "All-time revenue", value: formatInr(sa.total_revenue * 100), sub: "confirmed, net of refunds",
      tooltip: "Total confirmed revenue collected across all time, net of processed refunds" },
  ] : [];

  const revStat = stat(daily.map((x) => x.revenue / 100));
  const userStat = stat(daily.map((x) => x.signups));
  const aiStat = stat(daily.map((x) => x.ai_spend));
  const appRows = daily.map((x) => ({ ...x, queued: Math.max(0, x.applications - x.submitted - x.failed) }));
  const sumK = (k: "submitted" | "failed" | "queued") => appRows.reduce((a, x) => a + x[k], 0);
  const funnel = d?.funnel;
  const states = d?.payment_states ?? {};
  const stateRows = [["paid", "Paid", KIT.good], ["refunded", "Refunded", KIT.violet], ["failed", "Failed", KIT.bad], ["authorized", "Authorized", KIT.info], ["pending", "Awaiting payment", KIT.warn], ["abandoned", "Abandoned", KIT.muted]]
    .map(([k, label, color]) => ({ label, value: states[k] ?? 0, color })).filter((r) => r.value > 0);
  const empty = !g.isLoading && daily.length === 0;
  const prevByDate = new Map((d?.previous_daily ?? []).map((x) => [x.aligned_to, x]));
  const hasPrev = compare && (d?.previous_daily ?? []).some((x) => x.revenue || x.signups || x.ai_spend || x.refunds);   // no usable baseline → no overlay
  const errProps = { error: g.isError ? getErrorMessage(g.error, "The analytics request failed") : null, onRetry: () => { g.refetch(); } };
  const prevS = (key: string): Series => ({ key: `prev_${key}`, name: "Previous period", color: KIT.muted, dashed: true, compareOf: key });

  return (
    <div className="space-y-3 animate-in fade-in duration-150">
      <PageHeader title="Analytics" className="mb-0"
        description={d ? `${dayTick(d.window.since.slice(0, 10))} – ${dayTick(d.window.until.slice(0, 10))} (UTC), compared with the ${d.window.days} days before` : undefined}
        toolbar={<>
          <button type="button" aria-pressed={compare} onClick={() => setCompare(!compare)} title="Overlay the previous period of the same length"
            className={`h-8 px-3 rounded-md border text-[12px] transition-colors ${compare ? "bg-white/[0.08] border-white/25 text-white" : "border-[var(--app-border)] text-zinc-400 hover:text-zinc-200"}`}>Compare previous period</button>
          <SegmentedControl options={Object.keys(RANGES).map((k) => ({ label: k, value: k }))} value={range} onChange={setRange} />
        </>} />
      {g.isError && <p className="text-[13px] text-rose-300">{getErrorMessage(g.error, "Could not load analytics")}</p>}
      {!d && g.isLoading && <p className="text-[13px] text-[var(--app-text-dim)]">Loading analytics…</p>}
      {d && (
        <>
          <KpiStrip items={kpis} columns={6} />
          <div className="grid gap-3 lg:grid-cols-2">
            <ChartPanel title="Revenue" subtitle="Confirmed payments net of refunds, INR"
              value={formatInr(rev!.current)} valueLabel="Total revenue"
              comparisonValue={formatInr(rev!.previous)} comparisonLabel="vs prev period"
              delta={rev!.delta_pct}
              stats={[{ label: "Avg / day", value: `₹${n0(revStat.avg)}` }, { label: "Best day", value: `₹${n0(revStat.peak)}` }]}
              series={[{ key: "rev", name: "Revenue", color: KIT.good, total: formatInr(rev!.current) }, { key: "ref", name: "Refunds", color: KIT.violet, total: formatInr(cmp("refunds")!.current) }, ...(hasPrev ? [prevS("rev")] : [])]}
              loading={g.isLoading} {...errProps} empty={empty || (rev!.current === 0 && cmp("refunds")!.current === 0 && !(hasPrev && rev!.previous > 0))} emptyText="No confirmed payments or refunds in this period">
              {(h) => <TimeArea data={daily.map((x) => ({ bucket: x.date, rev: x.revenue / 100, ref: x.refunds / 100, ...(hasPrev ? { prev_rev: (prevByDate.get(x.date)?.revenue ?? 0) / 100 } : {}) })) as never} hidden={h} xFmt={dayTick} labelFmt={dayLabel} yFmt={(v) => `₹${n0(v)}`} yWidth={56}
                compare={hasPrev ? { rev: "prev_rev" } : undefined}
                valueFmt={(v) => `₹${v.toLocaleString("en-IN")}`} series={[{ key: "rev", name: "Revenue", color: KIT.good }, { key: "ref", name: "Refunds", color: KIT.violet }, ...(hasPrev ? [prevS("rev")] : [])]} />}
            </ChartPanel>
            <ChartPanel title="New users" subtitle="Registrations per day"
              value={n0(usr!.current)} valueLabel="Registrations"
              comparisonValue={n0(usr!.previous)} comparisonLabel="vs prev period"
              delta={usr!.delta_pct}
              stats={[{ label: "Avg / day", value: userStat.avg.toFixed(1) }, { label: "Best day", value: n0(userStat.peak) }]}
              series={hasPrev ? [{ key: "signups", name: "New users", color: KIT.info }, { ...prevS("signups"), dashed: false }] : undefined}
              loading={g.isLoading} {...errProps} empty={empty || (usr!.current === 0 && !(hasPrev && usr!.previous > 0))} emptyText="No registrations in this period">
              {(h) => <TimeBars data={daily.map((x) => ({ bucket: x.date, signups: x.signups, ...(hasPrev ? { prev_signups: prevByDate.get(x.date)?.signups ?? 0 } : {}) })) as never} hidden={h} xFmt={dayTick} labelFmt={dayLabel} yFmt={n0} valueFmt={(v) => n0(v)}
                compare={hasPrev ? { signups: "prev_signups" } : undefined} series={[{ key: "signups", name: "New users", color: KIT.info }, ...(hasPrev ? [{ ...prevS("signups"), dashed: false }] : [])]} />}
            </ChartPanel>
            <ChartPanel title="Applications" subtitle={`Created in the last ${d.window.days} days, split by lifecycle outcome`}
              value={n0(cmp("applications")!.current)} valueLabel="Total created"
              comparisonValue={n0(cmp("applications")!.previous)} comparisonLabel="vs prev period"
              delta={cmp("applications")!.delta_pct}
              footer={<p className="text-[11px] text-zinc-500">Tracks applications created within this window. See Queue Monitor for all-time processing queues.</p>}
              series={[{ key: "submitted", name: "Submitted", color: KIT.good, total: n0(sumK("submitted")) }, { key: "failed", name: "Failed", color: KIT.bad, total: n0(sumK("failed")) }, { key: "queued", name: "Queued (in window)", color: KIT.muted, total: n0(sumK("queued")) }]}
              loading={g.isLoading} {...errProps} empty={empty || cmp("applications")!.current === 0}>
              {(h) => <TimeBars data={appRows.map((x) => ({ ...x, bucket: x.date })) as never} stacked hidden={h} xFmt={dayTick} labelFmt={dayLabel} yFmt={n0} valueFmt={(v) => n0(v)}
                series={[{ key: "submitted", name: "Submitted", color: KIT.good }, { key: "failed", name: "Failed", color: KIT.bad }, { key: "queued", name: "Queued (in window)", color: KIT.muted }]} />}
            </ChartPanel>
            <ChartPanel title="AI spend" subtitle="Applivo-funded model cost, USD"
              value={formatAdaptiveUsd(ai!.current)} valueLabel="Total spend"
              comparisonValue={formatAdaptiveUsd(ai!.previous)} comparisonLabel="vs prev period"
              delta={ai!.delta_pct} invertDelta
              stats={[{ label: "Avg / day", value: formatAdaptiveUsd(aiStat.avg) }, { label: "Requests", value: n0(cmp("ai_requests")!.current) }]}
              footer={<Link href="/admin/ai/overview" className="hover:text-white">Open AI Observability →</Link>} series={hasPrev ? [{ key: "ai_spend", name: "AI spend", color: KIT.violet }, prevS("ai_spend")] : undefined}
              loading={g.isLoading} {...errProps} empty={empty || (ai!.current === 0 && !(hasPrev && ai!.previous > 0))} emptyText="No AI spend in this period">
              {(h) => <TimeArea data={daily.map((x) => ({ bucket: x.date, ai_spend: x.ai_spend, ...(hasPrev ? { prev_ai_spend: prevByDate.get(x.date)?.ai_spend ?? 0 } : {}) })) as never} hidden={h} xFmt={dayTick} labelFmt={dayLabel} yFmt={(v) => formatAdaptiveUsd(v)} yWidth={58} valueFmt={(v) => formatAdaptiveUsd(v)}
                compare={hasPrev ? { ai_spend: "prev_ai_spend" } : undefined} series={[{ key: "ai_spend", name: "AI spend", color: KIT.violet }, ...(hasPrev ? [prevS("ai_spend")] : [])]} />}
            </ChartPanel>
          </div>

          <div className="grid gap-3 lg:grid-cols-3">
            <Panel title="Payment funnel" subtitle="Distinct users in this period">
              {funnel && (
                <BarList rows={[
                  { label: "Registered", value: funnel.registered, color: KIT.info },
                  { label: "Started checkout", value: funnel.started_checkout, color: KIT.violet, sub: funnel.registered ? `${Math.round((100 * funnel.started_checkout) / funnel.registered)}% of registered` : undefined },
                  { label: "Paid", value: funnel.paid, color: KIT.good, sub: funnel.started_checkout ? `${Math.round((100 * funnel.paid) / funnel.started_checkout)}% of checkouts` : undefined },
                ]} />
              )}
              <p className="mt-3 text-[11px] text-[var(--app-text-dim)]">{funnel?.note}</p>
            </Panel>
            <Panel title="Payment outcomes" subtitle="Orders created in this period" right={<Link href="/admin/payments/overview" className="text-[11.5px] text-[var(--app-text-dim)] hover:text-white">Details</Link>}>
              {stateRows.length ? <BarList rows={stateRows} /> : <p className="text-[12.5px] text-[var(--app-text-dim)]">No orders in this period.</p>}
            </Panel>
            <Panel title="Subscribers by plan" subtitle="Active subscriptions today and revenue this period">
              {d.active_subscriptions_by_plan.length || d.revenue_by_plan.length ? (
                <table className="w-full text-[12.5px]">
                  <thead><tr className="text-[11.5px] text-[var(--app-text-dim)]"><th className="text-left font-medium pb-1.5">Plan</th><th className="text-right font-medium pb-1.5">Active</th><th className="text-right font-medium pb-1.5" title="Active subscriptions at list price, whether or not a payment backs them">List value / mo</th><th className="text-right font-medium pb-1.5">Revenue</th></tr></thead>
                  <tbody className="divide-y divide-[var(--app-border)]">
                    {["starter", "pro", "premium"].map((p) => {
                      const a = d.active_subscriptions_by_plan.find((x) => x.plan === p);
                      const r = d.revenue_by_plan.find((x) => x.plan.toLowerCase() === p);
                      return <tr key={p}><td className="py-1.5 capitalize text-zinc-200">{p}</td><td className="py-1.5 text-right tabular-nums">{a?.count ?? 0}</td><td className="py-1.5 text-right tabular-nums">{formatInr(a?.mrr_paise ?? 0)}</td><td className="py-1.5 text-right tabular-nums">{formatInr(r?.revenue_paise ?? 0)}</td></tr>;
                    })}
                  </tbody>
                </table>
              ) : <p className="text-[12.5px] text-[var(--app-text-dim)]">No subscriptions yet.</p>}
            </Panel>
          </div>

          {d.applications_by_status.length > 0 && (
            <Panel title="Applications by status" subtitle="Created in this period">
              <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                <BarList rows={d.applications_by_status.slice(0, Math.ceil(d.applications_by_status.length / 2)).map((r) => ({ label: title(r.status), value: r.count, color: r.status === "failed" ? KIT.bad : ["applied", "viewed", "shortlisted", "interview_scheduled", "offer_received"].includes(r.status) ? KIT.good : KIT.muted }))} />
                <BarList rows={d.applications_by_status.slice(Math.ceil(d.applications_by_status.length / 2)).map((r) => ({ label: title(r.status), value: r.count, color: r.status === "failed" ? KIT.bad : KIT.muted }))} />
              </div>
            </Panel>
          )}

          <div>
            <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-zinc-300 mb-2">Subscription health</h2>
            <KpiStrip items={saas} columns={6} />
          </div>
        </>
      )}
    </div>
  );
}

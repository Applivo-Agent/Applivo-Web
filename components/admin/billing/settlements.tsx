"use client";
import React, { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { PageHeader } from "../ui/page-header";
import { Drawer } from "../ui/drawer";
import { CopyId } from "../ui/copy-id";
import { card, inr, Pill, StateMessage, th, td, when, type Tone } from "./shared";

interface Settlement { id: string; status: string | null; amount_paise: number | null; fees_paise: number | null; tax_paise: number | null; utr: string | null; created_at: string | null; timeline?: { event: string; at: string | null }[] }
const PAGE = 25;
const TONE: Record<string, Tone> = { processed: "success", created: "info", initiated: "info", failed: "danger" };

export function Settlements() {
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const q = useQuery({
    queryKey: ["pay-settlements", page],
    queryFn: () => api.get<{ items: Settlement[]; count: number }>("/admin/settlements", { params: { count: PAGE, skip: page * PAGE } }).then((r) => r.data),
    placeholderData: keepPreviousData, staleTime: 60_000, retry: false,
  });
  const detail = useQuery({ queryKey: ["pay-settlement", sel], enabled: !!sel, retry: false, queryFn: () => api.get<Settlement>(`/admin/settlements/${sel}`).then((r) => r.data) });
  const items = q.data?.items ?? [];
  return (
    <div className="space-y-3">
      <PageHeader
        title="Settlements"
        description="Payouts to your bank as reported by Razorpay"
        className="mb-0"
        toolbar={
          <button type="button" className="app-btn disabled:opacity-50" disabled={q.isFetching} onClick={() => q.refetch()}>
            {q.isFetching ? "Reading from Razorpay…" : "Reload from Razorpay"}
          </button>
        }
      />
      {q.isLoading && <StateMessage kind="loading" title="Loading settlements from Razorpay…" />}
      {q.isError && <StateMessage kind="error" title="Could not load settlements" detail={getErrorMessage(q.error, "Razorpay did not respond")}
        action={<button className="app-btn" onClick={() => q.refetch()}>Try again</button>} />}
      {q.data && items.length === 0 && <StateMessage kind="empty" title="No settlements yet" detail="Razorpay has not settled any payments to the bank account." />}
      {items.length > 0 && (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full">
            <thead className="border-b border-[var(--app-border)]"><tr>
              <th className={`${th} text-left`}>Created (UTC)</th>
              <th className={`${th} text-left`}>Settlement ID</th>
              <th className={`${th} text-left`}>UTR</th>
              <th className={`${th} text-right`}>Gross</th>
              <th className={`${th} text-right`}>Fees</th>
              <th className={`${th} text-right`}>Tax</th>
              <th className={`${th} text-right`}>Net settled</th>
              <th className={`${th} text-left`}>Status</th>
            </tr></thead>
            <tbody className="divide-y divide-[var(--app-border)]">
              {items.map((s) => {
                const gross = (s.amount_paise ?? 0) + (s.fees_paise ?? 0) + (s.tax_paise ?? 0);
                return (
                  <tr key={s.id} className="hover:bg-white/[0.02] cursor-pointer" onClick={() => setSel(s.id)}>
                    <td className={`${td} whitespace-nowrap`}>{when(s.created_at)}</td>
                    <td className={td}><span className="tabular-nums text-[11px]">{s.id}</span></td>
                    <td className={td}><span className="tabular-nums text-[11px]">{s.utr ?? "—"}</span></td>
                    <td className={`${td} text-right tabular-nums text-zinc-400`}>{inr(gross)}</td>
                    <td className={`${td} text-right tabular-nums text-rose-300`}>-{inr(s.fees_paise)}</td>
                    <td className={`${td} text-right tabular-nums text-rose-300`}>-{inr(s.tax_paise)}</td>
                    <td className={`${td} text-right tabular-nums font-medium text-emerald-400`}>{inr(s.amount_paise)}</td>
                    <td className={td}><Pill tone={TONE[s.status ?? ""] ?? "neutral"}>{s.status ?? "unknown"}</Pill></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="flex items-center justify-between px-3 py-2 border-t border-[var(--app-border)] text-[11px] text-[var(--app-text-dim)]">
            <span>Showing {page * PAGE + 1}–{page * PAGE + items.length}</span>
            <span className="inline-flex gap-3">
              <button disabled={page === 0} onClick={() => setPage(page - 1)} className="hover:text-white disabled:opacity-40">Previous</button>
              <button disabled={items.length < PAGE} onClick={() => setPage(page + 1)} className="hover:text-white disabled:opacity-40">Next</button>
            </span>
          </div>
        </div>
      )}
      <p className="text-[11px] text-[var(--app-text-dim)]">Values are read directly from Razorpay&apos;s live settlement API. A settlement is an automated bank transfer; net amount equals gross minus payment gateway fees and applicable GST.</p>

      <Drawer open={!!sel} onClose={() => setSel(null)} title="Settlement" description={sel ?? undefined} width="max-w-lg">
        <div className="p-4 space-y-3 text-[12px]">
          {detail.isLoading && <p className="text-[var(--app-text-dim)]">Loading…</p>}
          {detail.isError && <p className="text-rose-300">{getErrorMessage(detail.error, "Could not load this settlement")}</p>}
          {detail.data && (
            <>
              <dl className="grid grid-cols-2 gap-3">
                {([
                  ["Net settled", inr(detail.data.amount_paise)],
                  ["Gross amount", inr((detail.data.amount_paise ?? 0) + (detail.data.fees_paise ?? 0) + (detail.data.tax_paise ?? 0))],
                  ["Gateway Fees", inr(detail.data.fees_paise)],
                  ["GST / Tax", inr(detail.data.tax_paise)],
                  ["Status", detail.data.status ?? "—"],
                  ["Created (UTC)", when(detail.data.created_at)],
                  ["UTR number", detail.data.utr ?? "—"]
                ] as [string, string][]).map(([k, v]) => (
                  <div key={k}><dt className="text-[11px] text-[var(--app-text-dim)]">{k}</dt><dd className="text-zinc-100 tabular-nums break-all">{v}</dd></div>))}
              </dl>
              <CopyId id={detail.data.id} truncate={false} label="Settlement ID" />
              <ol className="border-l border-[var(--app-border)] pl-3 space-y-2">
                {(detail.data.timeline ?? []).map((t) => <li key={t.event}><div className="text-zinc-100">{t.event}</div><div className="text-[11px] text-[var(--app-text-dim)]">{when(t.at)}</div></li>)}
              </ol>
            </>
          )}
        </div>
      </Drawer>
    </div>
  );
}

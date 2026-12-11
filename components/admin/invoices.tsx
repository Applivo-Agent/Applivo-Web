"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { Card, CardHeader } from "./ui/card";
import { StatusChip } from "./ui/status-chip";
import { CopyId } from "./ui/copy-id";

interface Row {
  payment_id: string;
  invoice_ref: string;
  user_email: string | null;
  plan: string | null;
  amount_paise: number;
  currency: string;
  payment_status: string;
  refunded: boolean;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  payment_date: string | null;
  file_available: boolean;
}
interface Page {
  items: Row[];
  total: number;
  page: number;
  page_size: number;
}

const inr = (paise: number) => `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
const titleCase = (v: string) => v.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

export function Invoices() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [applied, setApplied] = useState("");
  const [status, setStatus] = useState("");

  const q = useQuery({
    queryKey: ["admin-invoices", page, applied, status],
    queryFn: () =>
      api
        .get<Page>("/admin/invoices", {
          params: { page, page_size: 25, search: applied || undefined, status: status || undefined },
        })
        .then((r) => r.data),
  });

  const download = async (r: Row) => {
    try {
      const res = await api.get(`/admin/payments/${r.payment_id}/invoice`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${r.invoice_ref}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Invoice PDF downloaded");
    } catch (e) {
      toast.error("Download failed: " + getErrorMessage(e, "invoice unavailable"));
    }
  };

  const regen = useMutation({
    mutationFn: (id: string) => api.post(`/admin/payments/${id}/invoice/regenerate`),
    onSuccess: () => {
      toast.success("Invoice PDF regenerated successfully");
      qc.invalidateQueries({ queryKey: ["admin-invoices"] });
    },
    onError: (e) => toast.error(getErrorMessage(e, "Could not regenerate")),
  });

  const pages = q.data ? Math.max(1, Math.ceil(q.data.total / q.data.page_size)) : 1;

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-white/[0.06]">
        <div>
          <h1 className="text-[length:var(--fs-title)] font-normal leading-7 text-white tracking-[-0.01em]">Invoices</h1>
          <p className="text-[11.5px] text-zinc-500 font-normal mt-0.5">
            Official GST-compliant tax invoices generated for confirmed customer subscription payments.
          </p>
        </div>

        <button
          onClick={() => q.refetch()}
          className="flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-white/10 hover:bg-white/5 text-zinc-300 text-[11.5px] font-medium transition-colors w-fit"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", q.isFetching && "animate-spin")} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setApplied(search);
            setPage(1);
          }}
          className="flex-1 min-w-[220px] max-w-sm"
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search email, payment ID, order ID…"
            className="w-full h-7 px-2.5 rounded-lg bg-white/[0.03] border border-white/10 text-[12px] text-white placeholder:text-zinc-500 outline-none focus:border-white/20 transition-colors"
          />
        </form>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="h-7 px-2 rounded-lg bg-white/[0.03] border border-white/10 text-[11.5px] text-zinc-300 outline-none"
        >
          <option value="">All Statuses</option>
          <option value="captured">Captured</option>
          <option value="success">Success (Legacy)</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <Card>
        <CardHeader
          title="Generated Tax Invoices"
          description="Invoices exist exclusively for confirmed receipts (pending orders are excluded)"
        />

        {q.isLoading ? (
          <div className="py-16 text-center text-zinc-500">
            <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-zinc-500" />
            <p className="text-[12px]">Loading tax invoices...</p>
          </div>
        ) : q.isError ? (
          <div className="p-3 text-rose-400 text-[13px]">
            {getErrorMessage(q.error, "Failed to load invoices")}
          </div>
        ) : (
          <div className="overflow-x-auto mt-1">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="border-b border-white/[0.06] h-8 text-[11px] font-medium text-zinc-500 normal-case">
                  <th className="py-1 px-3 first:pl-0 font-medium">Invoice Number</th>
                  <th className="py-1 px-3 font-medium">Date</th>
                  <th className="py-1 px-3 font-medium">Customer User</th>
                  <th className="py-1 px-3 font-medium">Plan</th>
                  <th className="py-1 px-3 font-medium">Amount (INR)</th>
                  <th className="py-1 px-3 font-medium">Status</th>
                  <th className="py-1 px-3 font-medium">Gateway Order / Payment</th>
                  <th className="py-1 px-3 last:pr-0 text-right font-medium">PDF File</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {q.data!.items.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-[13px] text-zinc-500">
                      No tax invoices match current query
                    </td>
                  </tr>
                ) : (
                  q.data!.items.map((r) => (
                    <tr key={r.payment_id} className="h-9 hover:bg-white/[0.02] transition-colors">
                      <td className="py-1 px-3 first:pl-0 font-mono font-medium text-white text-[12px]">
                        {r.invoice_ref}
                      </td>
                      <td className="py-1 px-3 tabular-nums text-zinc-400 text-[11.5px]">
                        {r.payment_date ? new Date(r.payment_date).toLocaleDateString() : "—"}
                      </td>
                      <td className="py-1 px-3 text-zinc-300 text-[13px]">
                        {r.user_email || "system"}
                      </td>
                      <td className="py-1 px-3 font-medium text-zinc-300 text-[13px]">
                        {r.plan ? titleCase(r.plan) : "—"}
                      </td>
                      <td className="py-1 px-3 tabular-nums font-semibold text-white text-[13px]">
                        {inr(r.amount_paise)}
                      </td>
                      <td className="py-1 px-3">
                        <StatusChip
                          status={r.refunded ? "purple" : "success"}
                          label={r.refunded ? "Refunded" : titleCase(r.payment_status)}
                        />
                      </td>
                      <td className="py-1 px-3 font-mono text-[11px] text-zinc-400">
                        <CopyId id={r.razorpay_payment_id || r.razorpay_order_id || r.payment_id} />
                      </td>
                      <td className="py-1 px-3 last:pr-0 text-right">
                        {r.file_available ? (
                          <button
                            onClick={() => download(r)}
                            className="inline-flex items-center gap-1.5 h-7 px-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white text-[11.5px] font-medium border border-white/10 transition-colors"
                          >
                            <Download className="h-3 w-3" />
                            <span>PDF</span>
                          </button>
                        ) : r.refunded ? (
                          <span className="text-zinc-500 text-[11px]">Refunded</span>
                        ) : (
                          <button
                            disabled={regen.isPending}
                            onClick={() => {
                              if (confirm("Regenerate this invoice from the payment record?")) {
                                regen.mutate(r.payment_id);
                              }
                            }}
                            className="text-amber-400 hover:underline text-[11.5px] disabled:opacity-50"
                          >
                            Regenerate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {q.data && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 mt-2.5 border-t border-white/[0.04] text-[11.5px] text-zinc-400">
            <span className="tabular-nums">{q.data.total.toLocaleString()} total invoices</span>
            <div className="flex items-center gap-1.5">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-7 px-2.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 text-zinc-300 text-[11.5px] font-medium disabled:opacity-40 transition-colors"
              >
                Previous
              </button>
              <span className="tabular-nums text-zinc-300 text-[11.5px] px-1">
                {page} / {pages}
              </span>
              <button
                disabled={page >= pages}
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                className="h-7 px-2.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 text-zinc-300 text-[11.5px] font-medium disabled:opacity-40 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  Download, Loader2, RefreshCw, ArrowUpDown, ArrowUp, ArrowDown,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { InviteUserButton } from "@/components/admin/invite-user-dialog";
import { cn, getErrorMessage } from "@/lib/utils";
import { Card } from "./ui/card";
import { PageHeader } from "./ui/page-header";
import { ScraperHealth } from "./scraper-health";
import { StatusChip } from "./ui/status-chip";
import { CopyId } from "./ui/copy-id";
import { ConfirmDialog } from "./ui/confirm-dialog";
import { Drawer } from "./ui/drawer";
import { PaymentDetail } from "./payment-detail";
import { SearchInput } from "./ui/search-input";

interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

const PAGE_SIZE = 25;

/**
 * Server-side list state. The search text and select filters live in the URL, so a link to a page that is already
 * open (from ⌘K, say) applies at once and a reload keeps them. Any change to them goes back to page 1.
 */
function useServerList<T>(endpoint: string, filterKeys: string[], defaultSort?: { key: string; dir: "asc" | "desc" }) {
  const url = useSearchParams();
  const search = url.get("search") ?? "";
  const filters: Record<string, string> = Object.fromEntries(filterKeys.map((k) => [k, url.get(k) ?? ""]));
  const [sort, setSort] = useState(defaultSort);

  const scope = JSON.stringify([search, filters, sort]);
  const [paging, setPaging] = useState({ scope, page: 1 });
  const page = paging.scope === scope ? paging.page : 1;

  const setUrl = (key: string, value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    const query = next.toString();
    window.history.replaceState(null, "", query ? `${window.location.pathname}?${query}` : window.location.pathname);
  };

  const params = {
    page,
    page_size: PAGE_SIZE,
    search: search || undefined,
    sort: sort?.key,
    order: sort?.dir,
    ...Object.fromEntries(Object.entries(filters).map(([k, v]) => [k, v || undefined])),
  };

  const q = useQuery({
    queryKey: ["admin-list", endpoint, params],
    queryFn: () => api.get<Paged<T>>(endpoint, { params }).then((r) => r.data),
    placeholderData: keepPreviousData,
  });

  return {
    q,
    page,
    setPage: (next: number) => setPaging({ scope, page: next }),
    search,
    setSearch: (value: string) => setUrl("search", value),
    sort,
    toggleSort: (key: string) => setSort((cur) => ({ key, dir: cur?.key === key && cur.dir === "desc" ? "asc" : "desc" })),
    filters,
    setFilter: (k: string, v: string) => setUrl(k, v),
  };
}

function Toolbar({
  list,
  placeholder,
  selects,
  extra,
}: {
  list: ReturnType<typeof useServerList>;
  placeholder: string;
  extra?: React.ReactNode;
  selects: { key: string; label: string; options: [string, string][] }[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-3">
      <SearchInput value={list.search} onSearch={list.setSearch} placeholder={placeholder} className="flex-1 min-w-[220px] max-w-sm" />

      {selects.map((s) => (
        <select
          key={s.key}
          value={list.filters[s.key]}
          onChange={(e) => list.setFilter(s.key, e.target.value)}
          aria-label={s.label}
          className="h-8 px-2.5 rounded-md bg-[var(--app-nested,#18181b)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] text-[11px] font-medium text-zinc-300 outline-none focus:border-zinc-500 transition-colors"
        >
          <option value="">{s.label}</option>
          {s.options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      ))}

      <button
        type="button"
        onClick={() => list.q.refetch()}
        className="h-8 w-8 rounded-md border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
        title="Refresh table"
      >
        <RefreshCw className={cn("h-3.5 w-3.5", list.q.isFetching && "animate-spin")} />
      </button>

      {extra}
    </div>
  );
}

function TablePaginationFooter({ list }: { list: ReturnType<typeof useServerList> }) {
  const d = list.q.data;
  const pages = d ? Math.max(1, Math.ceil(d.total / d.page_size)) : 1;
  const from = d && d.total > 0 ? (list.page - 1) * list.q.data!.page_size + 1 : 0;
  const to = d ? Math.min(d.total, list.page * list.q.data!.page_size) : 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 mt-2.5 border-t border-white/[0.04] text-[11px] text-zinc-400">
      <span className="tabular-nums">
        {d ? `Showing ${from}–${to} of ${d.total.toLocaleString()} records` : ""}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          disabled={list.page <= 1}
          onClick={() => list.setPage(list.page - 1)}
          className="h-8 px-3 rounded-md bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] text-zinc-300 text-[11px] font-medium disabled:opacity-40 transition-colors"
        >
          Previous
        </button>
        <span className="tabular-nums text-zinc-300 text-[11px] px-1.5 font-medium">
          {list.page} / {pages}
        </span>
        <button
          disabled={list.page >= pages}
          onClick={() => list.setPage(list.page + 1)}
          className="h-8 px-3 rounded-md bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] text-zinc-300 text-[11px] font-medium disabled:opacity-40 transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
}

type Header = string | { label: string; sort: string };

function Shell<T>({
  title,
  subtitle,
  list,
  headers,
  empty,
  children,
  toolbar,
  above,
}: {
  title: string;
  subtitle?: string;
  /** Between the page title and the list. */
  above?: React.ReactNode;
  list: ReturnType<typeof useServerList<T>>;
  headers: Header[];
  empty: string;
  children: (rows: T[]) => React.ReactNode;
  toolbar: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <PageHeader title={title} description={subtitle} className="mb-0" />
      {above}
      <Card>
      {toolbar}

      {list.q.isLoading ? (
        <div className="py-16 text-center text-zinc-500">
          <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-zinc-500" />
          <p className="text-[11px]">Loading records...</p>
        </div>
      ) : list.q.isError ? (
        <p className="p-4 text-[12px] text-rose-400">{getErrorMessage(list.q.error, "Failed to load")}</p>
      ) : (
        <div className={cn("overflow-x-auto", list.q.isPlaceholderData && "opacity-60")}>
          <table className="w-full text-left text-[12px] border-collapse">
            <thead>
              <tr className="border-b border-white/[0.06] h-8 text-[11px] font-medium text-zinc-400">
                {headers.map((h) =>
                  typeof h === "string" ? (
                    <th key={h} className="py-1 px-3 first:pl-0 last:pr-0 font-medium">
                      {h}
                    </th>
                  ) : (
                    <th
                      key={h.sort}
                      className="py-1 px-3 first:pl-0 last:pr-0 font-medium"
                      aria-sort={
                        list.sort?.key === h.sort
                          ? list.sort.dir === "asc"
                            ? "ascending"
                            : "descending"
                          : "none"
                      }
                    >
                      <button
                        onClick={() => list.toggleSort(h.sort)}
                        className={cn(
                          "inline-flex items-center gap-1.5 hover:text-white transition-colors",
                          list.sort?.key === h.sort && "text-white"
                        )}
                      >
                        <span>{h.label}</span>
                        <span aria-hidden className="text-[11px]">
                          {list.sort?.key === h.sort ? (
                            list.sort.dir === "asc" ? (
                              <ArrowUp className="h-3 w-3" />
                            ) : (
                              <ArrowDown className="h-3 w-3" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3 w-3 opacity-40" />
                          )}
                        </span>
                      </button>
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {children(list.q.data!.items)}
              {list.q.data!.items.length === 0 && (
                <tr>
                  <td colSpan={headers.length} className="py-8 text-center text-[12px] text-zinc-500">
                    {empty}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <TablePaginationFooter list={list} />
      </Card>
    </div>
  );
}

const date = (v: string | null) => (v ? new Date(v).toLocaleDateString() : "—");
const titleCase = (v: string) => v.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
const inr = (paise: number) => `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
const csvCell = (v: unknown) => {
  const s = String(v ?? "");
  return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
};

// ── 1. Users (Metric style "Recent activity" table) ───────────────────────────────────
interface UserRow {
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
  ai_credits_used: number;
  ai_credits_limit: number;
  total_tokens: number;
}

export function UsersList() {
  const list = useServerList<UserRow>("/admin/users", ["status", "role", "plan"], {
    key: "created_at",
    dir: "desc",
  });
  const [confirmUser, setConfirmUser] = useState<{ user: UserRow; action: "deactivate" | "reactivate" } | null>(null);

  const handleToggleActive = async (reason: string) => {
    if (!confirmUser) return;
    const { user, action } = confirmUser;
    const newActive = action === "reactivate";
    try {
      await api.patch(`/admin/users/${user.id}`, { is_active: newActive, reason });
      toast.success(newActive ? "User account reactivated" : "User account deactivated");
      await list.q.refetch();
    } catch (e) {
      toast.error(getErrorMessage(e, "Action failed"));
    } finally {
      setConfirmUser(null);
    }
  };

  return (
    <>
      <Shell
        title="Users"
      subtitle="Registered platform user accounts, active subscriptions, and message limits"
      list={list}
      headers={[
        { label: "User", sort: "full_name" },
        "Plan",
        "Status",
        { label: "Applications", sort: "applications_count" },
        "AI Chat Messages (Month)",
        { label: "Tokens", sort: "total_tokens" },
        { label: "Last Login", sort: "last_login_at" },
        { label: "Joined", sort: "created_at" },
        "Action",
      ]}
      empty="No user accounts match query"
      toolbar={
        <Toolbar
          list={list}
          placeholder="Search by name, email or user ID…"
          selects={[
            {
              key: "status",
              label: "All Statuses",
              options: [
                ["active", "Active"],
                ["inactive", "Deactivated"],
              ],
            },
            {
              key: "role",
              label: "All Roles",
              options: [
                ["user", "Standard User"],
                ["admin", "Administrator"],
              ],
            },
            {
              key: "plan",
              label: "All Plans",
              options: [
                ["starter", "Starter"],
                ["pro", "Pro"],
                ["premium", "Premium"],
                ["none", "No Active Plan"],
              ],
            },
          ]}
          extra={<InviteUserButton onInvited={() => list.q.refetch()} />}
        />
      }
    >
      {(rows) =>
        rows.map((u) => {
          const msgPct =
            u.ai_credits_limit > 0
              ? Math.min(100, Math.round((u.ai_credits_used / u.ai_credits_limit) * 100))
              : 0;

          return (
            <tr key={u.id} className="h-9 hover:bg-white/[0.02] transition-colors">
              {/* User info with a user icon */}
              <td className="py-1 px-3 first:pl-0">
                <div className="flex items-center gap-2.5">
                  <div className="h-7 w-7 rounded-full bg-white/[0.06] border border-white/10 text-zinc-400 flex items-center justify-center shrink-0">
                    <UserRound className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={`/admin/users/detail/?id=${u.id}`}
                      className="font-medium text-white hover:underline truncate block max-w-[180px] text-[12px]"
                    >
                      {u.full_name || u.email}
                    </Link>
                    <div className="text-[11px] text-zinc-500 truncate max-w-[180px]">
                      {u.email}
                    </div>
                  </div>
                </div>
              </td>

              {/* Plan & Role Chip */}
              <td className="py-1 px-3">
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded text-[11px] font-medium border",
                      u.plan
                        ? "bg-white/[0.04] text-zinc-300 border-[var(--app-border-strong)]"
                        : "bg-white/[0.02] text-zinc-400 border-white/[0.05]"
                    )}
                  >
                    {u.plan ? titleCase(u.plan) : "None"}
                  </span>
                  {u.is_superuser && (
                    <span className="px-1.5 py-0.5 rounded text-[11px] bg-white text-black font-semibold">
                      Admin
                    </span>
                  )}
                </div>
              </td>

              {/* Status */}
              <td className="py-1 px-3">
                <StatusChip
                  status={u.is_active ? "active" : "neutral"}
                  label={u.is_active ? "Active" : "Deactivated"}
                />
              </td>

              {/* Applications count */}
              <td className="py-1 px-3 tabular-nums text-zinc-300 text-[12px]">{u.applications_count}</td>

              {/* AI Chat Messages mini-progress bar */}
              <td className="py-1 px-3 w-44">
                {u.ai_credits_limit > 0 ? (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] tabular-nums">
                    <span className="text-zinc-300">{u.ai_credits_used}</span>
                    <span className="text-zinc-500">{u.ai_credits_limit}</span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-white/[0.05] overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        msgPct > 90 ? "bg-rose-500" : msgPct > 75 ? "bg-amber-500" : "bg-zinc-300"
                      )}
                      style={{ width: `${u.ai_credits_limit > 0 ? msgPct : 0}%` }}
                    />
                  </div>
                </div>
                ) : (
                  <span className="text-[12px] tabular-nums text-zinc-300">{u.ai_credits_used}</span>
                )}
              </td>

              {/* Tokens */}
              <td className="py-1 px-3 tabular-nums text-zinc-400 text-[12px]">
                {u.total_tokens.toLocaleString()}
              </td>

              {/* Last login */}
              <td className="py-1 px-3 text-[11px] tabular-nums text-zinc-500">
                {date(u.last_login_at)}
              </td>

              {/* Joined */}
              <td className="py-1 px-3 text-[11px] tabular-nums text-zinc-500">
                {date(u.created_at)}
              </td>

              {/* Action */}
              <td className="py-1 px-3 last:pr-0 text-right">
                <button
                  onClick={() =>
                    setConfirmUser({
                      user: u,
                      action: u.is_active ? "deactivate" : "reactivate",
                    })
                  }
                  className="h-8 px-2.5 rounded-md text-[11px] text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-colors"
                >
                  {u.is_active ? "Deactivate" : "Reactivate"}
                </button>
              </td>
            </tr>
          );
        })}
      </Shell>
      {confirmUser && (
        <ConfirmDialog
          open={!!confirmUser}
          onClose={() => setConfirmUser(null)}
          title={`${confirmUser.action === "deactivate" ? "Deactivate" : "Reactivate"} User Account`}
          description={
            confirmUser.action === "deactivate"
              ? `Deactivate ${confirmUser.user.email}? They will be blocked from logging into Applivo until reactivated.`
              : `Reactivate ${confirmUser.user.email}? They will regain full access to their dashboard and account.`
          }
          requireReason={true}
          destructive={confirmUser.action === "deactivate"}
          onConfirm={handleToggleActive}
        />
      )}
    </>
  );
}

// ── 2. Subscriptions (Explore style status chip table) ────────────────────────────────
interface Sub {
  id: string;
  user_id: string;
  user_email: string;
  plan: string;
  status: string;
  start_date: string | null;
  end_date: string | null;
  daily_limit: number;
  razorpay_subscription_id: string | null;
  is_trial: boolean;
  trial_end_date: string | null;
  linked_payments: number;
  duplicate_active: boolean;
}

export function SubscriptionsList() {
  const list = useServerList<Sub>("/admin/subscriptions", ["status", "plan"]);

  return (
    <Shell
      title="Subscriptions"
      subtitle="Recurring billing agreements, autopay mandates, and trial periods"
      list={list}
      headers={[
        "User Account",
        "Plan",
        "Status",
        "Razorpay Mandate ID",
        "Trial Status",
        "Payments Count",
        "Start Date",
        "Renewal / End",
      ]}
      empty="No subscriptions match current criteria"
      toolbar={
        <Toolbar
          list={list}
          placeholder="Subscription ID, Razorpay subscription ID, user ID or email…"
          selects={[
            {
              key: "status",
              label: "All Statuses",
              options: [
                ["active", "Active"],
                ["trial", "Trial"],
                ["pending", "Pending"],
                ["expired", "Expired"],
                ["cancelled", "Cancelled"],
              ],
            },
            {
              key: "plan",
              label: "All Plans",
              options: [
                ["starter", "Starter"],
                ["pro", "Pro"],
                ["premium", "Premium"],
              ],
            },
          ]}
          extra={
            <Link
              href="/admin/subscriptions/duplicates"
              className="flex items-center gap-1.5 h-8 px-3 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-medium border border-amber-500/20 transition-colors"
            >
              <span>Review Duplicates</span>
            </Link>
          }
        />
      }
    >
      {(rows) =>
        rows.map((s) => (
          <tr key={s.id} className="h-9 hover:bg-white/[0.02] transition-colors">
            <td className="py-1 px-3 first:pl-0">
              <Link
                href={`/admin/users/detail/?id=${s.user_id}`}
                className="font-medium text-white hover:underline truncate block max-w-[200px] text-[12px]"
              >
                {s.user_email}
              </Link>
            </td>
            <td className="py-1 px-3 font-medium text-zinc-200 text-[12px]">{titleCase(s.plan)}</td>
            <td className="py-1 px-3">
              <div className="flex items-center gap-2">
                <StatusChip
                  status={s.status.toLowerCase() === "active" ? "active" : "neutral"}
                  label={titleCase(s.status)}
                />
                {s.duplicate_active && (
                  <Link
                    href="/admin/subscriptions/duplicates"
                    className="text-[11px] font-medium text-amber-400 hover:underline"
                  >
                    duplicate
                  </Link>
                )}
              </div>
            </td>
            <td className="py-1 px-3 text-[11px] text-zinc-400">
              {s.razorpay_subscription_id ? <CopyId id={s.razorpay_subscription_id} /> : "—"}
            </td>
            <td className="py-1 px-3 text-zinc-400 text-[11px]">
              {s.is_trial ? `Trial → ${date(s.trial_end_date)}` : "Standard"}
            </td>
            <td className="py-1 px-3 tabular-nums text-zinc-300 text-[12px]">{s.linked_payments}</td>
            <td className="py-1 px-3 tabular-nums text-zinc-400 text-[11px]">{date(s.start_date)}</td>
            <td className="py-1 px-3 last:pr-0 tabular-nums text-zinc-400 text-[11px]">
              {s.end_date ? date(s.end_date) : "Open-ended"}
            </td>
          </tr>
        ))
      }
    </Shell>
  );
}

// ── 3. Payments (Razorpay Dashboard feel) ─────────────────────────────────────────────
interface Pay {
  id: string;
  user_email: string;
  amount: number; // paise
  currency: string;
  status: string;
  plan: string | null;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  created_at: string;
  display_status?: { key: string; label: string; hint: string | null } | null;
  refund_amount?: number | null;
}

const PAY_TONE: Record<string, "success" | "danger" | "purple" | "warning" | "neutral" | "info"> = {
  paid: "success", refunded: "purple", failed: "danger", authorized: "info", pending: "warning", abandoned: "neutral",
};

export function PaymentsList() {
  const list = useServerList<Pay>("/admin/payments", ["status"]);
  const [openPayment, setOpenPayment] = useState<string | null>(null);

  const exportPage = () => {
    const rows = list.q.data?.items ?? [];
    const csv = [
      ["Payment ID", "User", "Plan", "Amount (INR)", "Status", "Order ID", "Razorpay Payment ID", "Created"],
      ...rows.map((p) => [
        p.id,
        p.user_email,
        p.plan,
        p.amount / 100,
        p.status,
        p.razorpay_order_id,
        p.razorpay_payment_id,
        p.created_at,
      ]),
    ]
      .map((r) => r.map(csvCell).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `payments-page-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Payments CSV exported");
  };

  return (
    <>
    <Shell
      title="Payments"
      subtitle="Confirmed transactional receipts, pending orders, and Razorpay reconciliations"
      list={list}
      headers={["User / Payment ID", "Plan", "Amount (INR)", "Payment Status", "Timestamp"]}
      empty="No payments match current criteria"
      toolbar={
        <Toolbar
          list={list}
          placeholder="Payment, order or Razorpay payment ID, invoice number, user ID or email…"
          selects={[
            {
              key: "status",
              label: "All Payment Statuses",
              options: [
                ["captured", "Captured (Paid)"],
                ["success", "Success (Legacy)"],
                ["pending", "Awaiting payment"],
                ["abandoned", "Abandoned (never paid)"],
                ["created", "Created (all unpaid orders)"],
                ["authorized", "Authorized"],
                ["failed", "Failed"],
                ["refunded", "Refunded"],
              ],
            },
          ]}
          extra={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={exportPage}
                className="flex items-center gap-1.5 h-8 px-3 rounded-md bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-white text-[11px] font-medium transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </button>
              <Link
                href="/admin/payments/reconciliation"
                className="flex items-center gap-1.5 h-8 px-3 rounded-md text-[11px] font-medium bg-white/[0.04] border border-[var(--app-border-strong)] text-zinc-200 hover:bg-white/[0.08] transition-colors"
              >
                <span>Reconcile Razorpay</span>
              </Link>
            </div>
          }
        />
      }
    >
      {(rows) =>
        rows.map((p) => {
          const st = p.status.toLowerCase();
          const isOk = ["captured", "success"].includes(st);
          const isFailed = st === "failed";
          const isRefunded = st === "refunded";

          return (
            <tr key={p.id} className="h-9 hover:bg-white/[0.02] transition-colors cursor-pointer" onClick={() => setOpenPayment(p.id)}>
              <td className="py-1 px-3 first:pl-0">
                <Link
                  href={`/admin/payments/detail/?id=${p.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="font-medium text-white hover:underline block max-w-[220px] truncate text-[12px]"
                >
                  {p.user_email}
                </Link>
                <div className="mt-0.5">
                  <CopyId id={p.razorpay_payment_id || p.razorpay_order_id || p.id} />
                </div>
              </td>
              <td className="py-1 px-3 font-medium text-zinc-300 text-[12px]">
                {p.plan ? titleCase(p.plan) : "—"}
                {p.amount === 500 && <div className="text-[11px] font-normal text-zinc-500">Trial card check · refunded</div>}
              </td>
              <td className="py-1 px-3 tabular-nums font-semibold text-white text-[12px]">
                {inr(p.amount)}
              </td>
              <td className="py-1 px-3">
                {p.display_status ? (
                  <span title={p.display_status.hint ?? undefined}>
                    <StatusChip status={PAY_TONE[p.display_status.key] ?? "neutral"} tone={PAY_TONE[p.display_status.key] ?? "neutral"} label={p.display_status.label} />
                  </span>
                ) : (
                  <StatusChip
                    status={isOk ? "success" : isFailed ? "danger" : isRefunded ? "purple" : "warning"}
                    label={titleCase(p.status)}
                  />
                )}
              </td>
              <td className="py-1 px-3 last:pr-0 tabular-nums text-[11px] text-zinc-400">
                {new Date(p.created_at).toLocaleString()}
              </td>
            </tr>
          );
        })
      }
    </Shell>
    <Drawer open={!!openPayment} onClose={() => setOpenPayment(null)} title="Payment" description={openPayment ?? undefined} width="max-w-2xl">
      {openPayment && <div className="p-4"><PaymentDetail paymentId={openPayment} embedded /></div>}
    </Drawer>
    </>
  );
}

// ── 4. Applications (Explore style table) ─────────────────────────────────────────────
interface App {
  id: string;
  user_email: string;
  job_title: string;
  company: string;
  status: string;
  error: string | null;
  created_at: string | null;
}

const APP_STATUSES = [
  "PENDING_APPROVAL",
  "QUEUED",
  "APPLYING",
  "APPLIED",
  "VIEWED",
  "SHORTLISTED",
  "INTERVIEW_SCHEDULED",
  "INTERVIEW_COMPLETED",
  "OFFER_RECEIVED",
  "OFFER_ACCEPTED",
  "OFFER_DECLINED",
  "REJECTED",
  "WITHDRAWN",
  "FAILED",
  "SKIPPED",
];

export function ApplicationsList() {
  const list = useServerList<App>("/admin/applications", ["status"]);

  return (
    <Shell
      title="Applications"
      subtitle="Applications filled and sent by the Chrome extension in the user's own browser"
      list={list}
      headers={["Applicant User", "Job Opportunity", "Company", "Submission Status", "Execution Error", "Logged Date"]}
      empty="No applications match query"
      toolbar={
        <Toolbar
          list={list}
          placeholder="Application or job ID, title, company, user ID or email…"
          selects={[
            {
              key: "status",
              label: "All Submission States",
              options: APP_STATUSES.map((s) => [s.toLowerCase(), titleCase(s)] as [string, string]),
            },
          ]}
        />
      }
    >
      {(rows) =>
        rows.map((a) => {
          const st = a.status.toLowerCase();
          const isSuccess = [
            "applied",
            "viewed",
            "shortlisted",
            "interview_scheduled",
            "interview_completed",
            "offer_received",
            "offer_accepted",
          ].includes(st);
          const isFail = ["failed", "rejected"].includes(st);

          return (
            <tr key={a.id} className="h-9 hover:bg-white/[0.02] transition-colors">
              <td className="py-1 px-3 first:pl-0 font-medium text-white text-[12px]">
                <span className="truncate block max-w-[200px]">{a.user_email}</span>
                <CopyId id={a.id} />
              </td>
              <td className="py-1 px-3 text-zinc-200 font-medium max-w-[220px] truncate text-[12px]">
                {a.job_title}
              </td>
              <td className="py-1 px-3 text-zinc-300 text-[12px]">{a.company}</td>
              <td className="py-1 px-3">
                <StatusChip
                  status={isSuccess ? "success" : isFail ? "danger" : "warning"}
                  label={titleCase(a.status)}
                />
              </td>
              <td className="py-1 px-3 text-zinc-400 max-w-[240px] truncate text-[11px]" title={a.error ?? undefined}>
                {a.error ? (
                  <span className="text-rose-400 tabular-nums text-[11px]">{a.error}</span>
                ) : (
                  "—"
                )}
              </td>
              <td className="py-1 px-3 last:pr-0 tabular-nums text-[11px] text-zinc-500">
                {date(a.created_at)}
              </td>
            </tr>
          );
        })
      }
    </Shell>
  );
}

// ── 5. Jobs (Scraped opportunities) ──────────────────────────────────────────────────
interface JobRow {
  id: string;
  title: string;
  company: string;
  source: string;
  status: string;
  scraped_at: string | null;
  shared: boolean;
  users: number;
}

export function JobsList() {
  const list = useServerList<JobRow>("/admin/jobs", ["status", "source"]);

  return (
    <Shell
      title="Jobs &amp; Scraper Feed"
      above={<ScraperHealth />}
      subtitle="Each job once, however many users have it"
      list={list}
      headers={["Job Title", "Company", "Portal Source", "Shared", "Users", "Status", "Scraped Date"]}
      empty="No job listings found"
      toolbar={
        <Toolbar
          list={list}
          placeholder="Title, company, job ID or source job ID…"
          selects={[
            {
              key: "status",
              label: "All Statuses",
              options: [
                ["active", "Active"],
                ["inactive", "Inactive"],
              ],
            },
            {
              key: "source",
              label: "All Sources",
              options: [
                ["internshala", "Internshala"],
                ["linkedin", "LinkedIn"],
                ["indeed", "Indeed"],
                ["wellfound", "Wellfound"],
                ["lever", "Lever"],
                ["greenhouse", "Greenhouse"],
                ["naukri", "Naukri"],
                ["glassdoor", "Glassdoor"],
                ["remoteok", "RemoteOK"],
                ["workday", "Workday"],
                ["company_site", "Company Site"],
                ["manual", "Manual"],
              ],
            },
          ]}
        />
      }
    >
      {(rows) =>
        rows.map((j) => (
          <tr key={j.id} className="h-9 hover:bg-white/[0.02] transition-colors">
            <td className="py-1 px-3 first:pl-0 font-medium text-white max-w-[280px] truncate text-[12px]">
              {j.title}
            </td>
            <td className="py-1 px-3 text-zinc-300 text-[12px]">{j.company}</td>
            <td className="py-1 px-3">
              <span className="px-1.5 py-0.5 rounded text-[11px] tabular-nums bg-white/[0.03] text-zinc-300 border border-white/[0.06] capitalize">
                {j.source}
              </span>
            </td>
            <td className="py-1 px-3 text-zinc-300 text-[12px]" title={j.shared ? "In the shared pool" : "Only in users' own lists"}>{j.shared ? "Yes" : "No"}</td>
            <td className="py-1 px-3 text-zinc-300 text-[12px] tabular-nums">{j.users}</td>
            <td className="py-1 px-3">
              <StatusChip
                status={j.status === "active" ? "active" : "neutral"}
                label={titleCase(j.status)}
              />
            </td>
            <td className="py-1 px-3 last:pr-0 tabular-nums text-[11px] text-zinc-500">
              {date(j.scraped_at)}
            </td>
          </tr>
        ))
      }
    </Shell>
  );
}

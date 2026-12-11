"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { subscriptionsApi, paymentsApi } from "@/lib/api";
import { useSubscription, PLAN_PRICES, PlanTier } from "@/lib/subscription";
import { useAuth } from "@/lib/auth";
import { cn, formatDate } from "@/lib/utils";
import {
  Check,
  CloudDownload,
  ListFilter,
  FileSpreadsheet,
  Loader2,
  Search,
  CreditCard,
  RotateCcw,
  ChevronDown,
  Copy,
  Sprout,
  Rocket,
  Crown,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { safeNext } from "@/lib/safe-redirect";
import { safeExternalUrl } from "@/lib/url-config";
import { PRICING_PLANS } from "@/lib/pricing-data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const TIERS: { tier: Exclude<PlanTier, "none">; label: string }[] = [
  { tier: "starter", label: "Starter" },
  { tier: "pro", label: "Pro" },
  { tier: "premium", label: "Premium" },
];

const RANK: Record<string, number> = { none: 0, starter: 1, pro: 2, premium: 3 };
const BTN =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] px-3 text-[12.5px] font-medium text-[var(--app-text)] transition-colors hover:bg-[var(--app-nested)] disabled:opacity-50";
const PLAN_BTN =
  "flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-card)] text-[13px] font-semibold text-[var(--app-text)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-[var(--app-nested)] disabled:opacity-60";
const PLAN_ICON = { starter: Sprout, pro: Rocket, premium: Crown } as const;

function formatDateTime(v?: string | null): string {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

function CopyValue({ value }: { value?: string | null }) {
  if (!value) return <span className="text-[var(--app-text-dim)]">—</span>;
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <span className="truncate font-mono text-[12px]">{value}</span>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(value).then(() => toast.success("Copied"), () => {});
        }}
        className="shrink-0 rounded p-0.5 text-[var(--app-text-dim)] hover:text-[var(--app-text)]"
        aria-label={`Copy ${value}`}
      >
        <Copy className="h-3 w-3" />
      </button>
    </span>
  );
}
const ICON_BTN =
  "inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--app-text-dim)] transition-colors hover:bg-[var(--app-nested)] hover:text-[var(--app-text)] disabled:opacity-50";

function getErrorMessage(err: any, fallback: string): string {
  const detail = err?.response?.data?.detail;
  return typeof detail === "string" && detail ? detail : fallback;
}

function isPaidPayment(p: any): boolean {
  const raw = String(p.status || "").toLowerCase();
  return raw === "captured" || raw === "success" || String(p.display?.key || "").toLowerCase() === "paid";
}

/** Short status label and dot colour for a billing row. */
function paymentStatus(p: any): { label: string; dot: string } {
  const raw = String(p.status || "").toLowerCase();
  const key = String(p.display?.key || "").toLowerCase();
  if (isPaidPayment(p)) return { label: "Paid", dot: "bg-emerald-500" };
  if (raw === "refunded" || key === "refunded") return { label: "Refunded", dot: "bg-sky-500" };
  if (key === "abandoned") return { label: "Not completed", dot: "bg-zinc-400" };
  if (raw === "failed" || key === "failed") return { label: "Failed", dot: "bg-red-500" };
  if (key === "pending" || raw === "created") return { label: "Pending", dot: "bg-amber-500" };
  if (raw === "cancelled" || key === "cancelled") return { label: "Cancelled", dot: "bg-zinc-400" };
  return { label: p.display?.label || p.status || "Unknown", dot: "bg-zinc-400" };
}
const PAGE_SIZE = 10;

// Strict neutral monochrome status metadata for subscription tier status
const SUB_STATUS: Record<
  string,
  { label: string; badgeColor: string; dotColor: string; note?: string }
> = {
  active: {
    label: "Active",
    badgeColor:
      "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    dotColor: "bg-emerald-400",
  },
  trial: {
    label: "Free trial",
    badgeColor:
      "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    dotColor: "bg-emerald-400",
  },
  pending: {
    label: "Payment pending",
    badgeColor:
      "bg-amber-500/10 text-amber-400 border-amber-500/20",
    dotColor: "bg-amber-400",
    note: "Subscription authorization is pending with bank or payment gateway.",
  },
  failed: {
    label: "Payment failed",
    badgeColor:
      "bg-rose-500/10 text-rose-400 border-rose-500/20",
    dotColor: "bg-rose-400",
    note: "Payment or mandate authorization failed. Please retry or contact support.",
  },
  cancelled: {
    label: "Cancelled",
    badgeColor:
      "bg-zinc-800/60 text-zinc-400 border-zinc-700",
    dotColor: "bg-zinc-400",
    note: "Your plan is cancelled but access remains active until the end of your billing cycle.",
  },
  trial_expired: {
    label: "Trial ended",
    badgeColor:
      "bg-zinc-800/60 text-zinc-400 border-zinc-700",
    dotColor: "bg-zinc-500",
    note: "Your 7-day free trial has expired. Choose a plan to restore automated applications.",
  },
  expired: {
    label: "Expired",
    badgeColor:
      "bg-zinc-800/60 text-zinc-400 border-zinc-700",
    dotColor: "bg-zinc-500",
  },
};

function inr(paise: unknown): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(Number(paise || 0) / 100));
}

export default function SubscriptionPage() {
  const { subscription: sub, refresh, isLoading: subLoading } = useSubscription();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();

  const historyQ = useQuery({
    queryKey: ["payment-history"],
    queryFn: () => paymentsApi.history().then((r) => r.data),
  });
  const payments: any[] = historyQ.data?.payments ?? [];

  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const checkoutLock = useRef(false);

  // Search & Filtering State for Billing History
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [newestFirst, setNewestFirst] = useState(true);
  const [openRow, setOpenRow] = useState<string | null>(null);

  // Modal Dialog States
  const [planConfirmModal, setPlanConfirmModal] = useState<{
    isOpen: boolean;
    tier: PlanTier;
    label: string;
    isUpgrade: boolean;
  }>({
    isOpen: false,
    tier: "starter",
    label: "Starter",
    isUpgrade: true,
  });

  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setRazorpayLoaded(true);
    document.body.appendChild(script);
    return () => {
      if (document.body.contains(script)) document.body.removeChild(script);
    };
  }, []);

  const subStatus = String(sub?.status ?? "").toLowerCase();
  const entitled = subStatus === "active" || subStatus === "trial";
  const billingPlan: PlanTier = entitled ? ((sub?.plan as PlanTier) ?? "none") : "none";
  const statusMeta = SUB_STATUS[subStatus] ?? {
    label: subStatus ? subStatus.replace(/_/g, " ") : "No subscription",
    badgeColor:
      "bg-zinc-800 text-zinc-300 border-zinc-700",
    dotColor: "bg-zinc-400",
  };
  const trialDays = sub?.trial_days_remaining ?? 0;

  const createOrderMut = useMutation({
    mutationFn: (plan: PlanTier) => paymentsApi.createOrder({ plan }),
    onSuccess: (res) => {
      if (!razorpayLoaded) {
        checkoutLock.current = false;
        toast.error("Payment gateway is initializing. Please try again in a few seconds.");
        return;
      }
      const { order_id, key_id, amount } = res.data;
      const rzp = new (window as any).Razorpay({
        key: key_id,
        amount,
        currency: "INR",
        name: "Applivo",
        description: `Applivo ${planConfirmModal.label} Subscription`,
        order_id,
        modal: {
          ondismiss: () => {
            checkoutLock.current = false;
          },
        },
        handler: async (response: any) => {
          try {
            await paymentsApi.verify({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast.success("Payment confirmed! Your subscription has been activated.");
            refresh();
            queryClient.invalidateQueries({ queryKey: ["subscription"] });
            queryClient.invalidateQueries({ queryKey: ["payment-history"] });
            const back = safeNext(new URLSearchParams(window.location.search).get("return_to"));
            if (back) router.push(back);
          } catch {
            toast.error(
              "Payment confirmation failed. If you were debited, our team will automatically resolve it."
            );
          } finally {
            checkoutLock.current = false;
          }
        },
        prefill: { email: user?.email, name: user?.full_name },
        theme: { color: "#18181b" },
      });
      rzp.open();
    },
    onError: (err: any) => {
      checkoutLock.current = false;
      toast.error(err.response?.data?.detail || "Could not initialize checkout. Please try again.");
    },
  });

  const cancelMut = useMutation({
    mutationFn: () => subscriptionsApi.cancel(),
    onSuccess: () => {
      toast.success(
        "Subscription cancelled. Access remains active until the end of your billing cycle."
      );
      setCancelModalOpen(false);
      refresh();
      queryClient.invalidateQueries({ queryKey: ["subscription"] });
    },
    onError: () => toast.error("Could not cancel subscription. Please contact support."),
  });

  const [syncing, setSyncing] = useState(false);

  const handleSyncStatus = async () => {
    setSyncing(true);
    try {
      const res = await paymentsApi.syncSubscription();
      if (res.data?.synced) {
        toast.success("Subscription verified and updated!");
        refresh();
        queryClient.invalidateQueries({ queryKey: ["subscription"] });
      } else {
        toast.info("Subscription status is still pending with payment gateway.");
      }
    } catch {
      toast.error("Could not sync subscription status.");
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    if (subStatus === "pending") {
      paymentsApi.syncSubscription().then((res) => {
        if (res.data?.synced) {
          toast.success("Subscription verified!");
          refresh();
          queryClient.invalidateQueries({ queryKey: ["subscription"] });
        }
      }).catch(() => {});
    }
  }, [subStatus, refresh, queryClient]);

  const startTrialMut = useMutation({
    mutationFn: () => paymentsApi.startTrialWithAutopay({ plan: "starter" }),
    onSuccess: (res) => {
      if (!razorpayLoaded) {
        checkoutLock.current = false;
        toast.error("Payment gateway is initializing. Please try again in a few seconds.");
        return;
      }
      const { subscription_id, key_id } = res.data || {};
      if (!subscription_id) {
        checkoutLock.current = false;
        toast.error("Could not initialize subscription checkout. Please try again.");
        return;
      }

      const rzp = new (window as any).Razorpay({
        key: key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        subscription_id,
        name: "Applivo",
        description: "Applivo STARTER Plan · 7-Day Free Trial",
        modal: {
          ondismiss: () => {
            checkoutLock.current = false;
          },
        },
        handler: async (response: any) => {
          try {
            toast.loading("Verifying your subscription...", { id: "sub-verify" });
            await paymentsApi.verifySubscription({
              razorpay_subscription_id: response.razorpay_subscription_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast.success("Trial activated! Your 7-day free trial has started.", { id: "sub-verify" });
            refresh();
            queryClient.invalidateQueries({ queryKey: ["subscription"] });
            queryClient.invalidateQueries({ queryKey: ["payment-history"] });
            const back = safeNext(new URLSearchParams(window.location.search).get("return_to"));
            router.push(back || "/dashboard");
          } catch (err: any) {
            toast.error(
              getErrorMessage(err, "Subscription verification failed. Please contact support."),
              { id: "sub-verify" }
            );
          } finally {
            checkoutLock.current = false;
          }
        },
        prefill: { email: user?.email, name: user?.full_name },
        theme: { color: "#18181b" },
      });
      rzp.open();
    },
    onError: (err: any) => {
      checkoutLock.current = false;
      toast.error(
        err.response?.data?.detail || "Could not start 7-day free trial. Please try again."
      );
    },
  });

  const handleOpenPlanModal = (tier: PlanTier, label: string) => {
    if (billingPlan === tier || checkoutLock.current || createOrderMut.isPending) return;
    const isUpgrade = RANK[tier] > RANK[billingPlan];
    setPlanConfirmModal({
      isOpen: true,
      tier,
      label,
      isUpgrade,
    });
  };

  const handleConfirmPlanChange = () => {
    checkoutLock.current = true;
    createOrderMut.mutate(planConfirmModal.tier);
    setPlanConfirmModal((prev) => ({ ...prev, isOpen: false }));
  };

  const downloadInvoice = async (p: any) => {
    setDownloading(p.id);
    try {
      const res = await paymentsApi.downloadInvoice(p.id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      const invNum = p.invoice_number || `APV-INV-${String(p.id).slice(0, 8).toUpperCase()}`;
      a.download = `Applivo-Invoice-${invNum}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Downloaded invoice ${invNum}`);
    } catch (err: any) {
      let detail = "Could not download invoice. Please try again later.";
      try {
        const t = await err?.response?.data?.text?.();
        if (t) detail = JSON.parse(t).detail || detail;
      } catch {
        /* fallback default */
      }
      toast.error(detail);
    } finally {
      setDownloading(null);
    }
  };

  const exportBillingCsv = () => {
    if (!payments || payments.length === 0) {
      toast.error("No billing records available to export.");
      return;
    }
    const headers = [
      "Invoice Number",
      "Transaction ID",
      "Order ID",
      "Plan",
      "Amount (INR)",
      "Purchase Date",
      "Billing Period",
      "Status",
    ];
    const rows = payments.map((p) => [
      p.invoice_number || `INV-${String(p.id).slice(0, 8).toUpperCase()}`,
      p.transaction_id || p.razorpay_payment_id || p.id,
      p.razorpay_order_id || "",
      p.plan ? p.plan.toUpperCase() : "STARTER",
      (Number(p.amount || 0) / 100).toFixed(2),
      p.created_at || "",
      p.billing_period || "Monthly",
      p.status || "",
    ]);
    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `applivo-billing-history-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("Billing history exported as CSV.");
  };

  // Filtered Billing Records
  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      // Status filter
      if (statusFilter !== "all") {
        const raw = String(p.status || "").toLowerCase();
        const key = String(p.display?.key || "").toLowerCase();
        const refunded = raw === "refunded" || key === "refunded";
        if (statusFilter === "paid" && !isPaidPayment(p)) return false;
        if (statusFilter === "refunded" && !refunded) return false;
        if (statusFilter === "unpaid" && (isPaidPayment(p) || refunded)) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inv = String(p.invoice_number || "").toLowerCase();
        const tx = String(
          p.transaction_id || p.razorpay_payment_id || p.razorpay_order_id || p.id
        ).toLowerCase();
        const plan = String(p.plan || "").toLowerCase();
        const status = String(p.display?.label || p.status || "").toLowerCase();
        const date = String(p.created_at || "").toLowerCase();
        return (
          inv.includes(q) ||
          tx.includes(q) ||
          plan.includes(q) ||
          status.includes(q) ||
          date.includes(q)
        );
      }

      return true;
    });
  }, [payments, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / PAGE_SIZE));
  const currentPageRows = useMemo(() => {
    const sorted = [...filteredPayments].sort((x, y) => {
      const d = new Date(y.created_at || 0).getTime() - new Date(x.created_at || 0).getTime();
      return newestFirst ? d : -d;
    });
    return sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  }, [filteredPayments, page, newestFirst]);

  const toggleSelected = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const downloadSelected = async () => {
    const chosen = payments.filter((p) => selected.has(p.id) && p.invoice_available);
    for (const p of chosen) await downloadInvoice(p);
    setSelected(new Set());
  };
  const renewLabel = subStatus === "trial" ? "Trial ends" : "Renews on";
  const renewDate = sub?.trial_end_date || sub?.end_date;
  const autopayLabel =
    sub?.autopay_status === "active" || (sub?.autopay_enabled && entitled)
      ? "On, renews automatically"
      : sub?.autopay_status === "pending" || subStatus === "pending"
      ? "Waiting for authorisation"
      : "Off";

  const autopayOn = autopayLabel.startsWith("On");
  const lastPaid = [...payments]
    .filter(isPaidPayment)
    .sort((x, y) => new Date(y.created_at || 0).getTime() - new Date(x.created_at || 0).getTime())[0];
  const periodDaysLeft = renewDate
    ? Math.max(0, Math.ceil((new Date(renewDate).getTime() - Date.now()) / 86_400_000))
    : null;

  const planLine =
    billingPlan !== "none"
      ? [
          `${billingPlan[0].toUpperCase()}${billingPlan.slice(1)} plan`,
          statusMeta.label,
          subStatus === "trial" && trialDays > 0 ? `${trialDays} ${trialDays === 1 ? "day" : "days"} left` : null,
          renewDate ? `${renewLabel.toLowerCase()} ${formatDate(renewDate)}` : null,
          `autopay ${autopayLabel === "Off" ? "off" : "on"}`,
        ]
          .filter(Boolean)
          .join(" · ")
      : subStatus && SUB_STATUS[subStatus]
      ? `${statusMeta.label}. Pick a plan to start applying automatically.`
      : "Manage your plan and billing history here.";

  return (
    <div className="dash-page w-full min-w-0 space-y-8 pb-16">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] shadow-[0_2px_6px_rgba(0,0,0,0.08)]">
            <CreditCard className="h-5 w-5 text-[var(--app-text-dim)]" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[20px] font-semibold tracking-tight text-[var(--app-text)]">Plans &amp; billing</h1>
            <p className="mt-0.5 text-[13px] text-[var(--app-text-dim)]">
              {subLoading ? "Loading your plan…" : billingPlan !== "none" ? "Manage your plan and billing history here." : planLine}
            </p>
            {statusMeta.note && billingPlan === "none" && SUB_STATUS[subStatus] && (
              <p className="mt-0.5 text-[12px] text-[var(--app-text-dim)]">{statusMeta.note}</p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {subStatus === "pending" && (
            <button type="button" onClick={handleSyncStatus} disabled={syncing} className={BTN}>
              {syncing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="h-3.5 w-3.5" />}
              Check status
            </button>
          )}
          {sub?.autopay_enabled && (
            <button
              type="button"
              onClick={async () => {
                try {
                  const res = await paymentsApi.getAutopayManageUrl();
                  const url = safeExternalUrl(res.data?.manage_url);
                  if (url) window.open(url, "_blank", "noopener");
                  else toast("Autopay is managed with your card or bank provider.");
                } catch {
                  toast.error("Could not fetch autopay settings.");
                }
              }}
              className={BTN}
            >
              Manage autopay
            </button>
          )}
          {(subStatus === "active" || subStatus === "trial") && (
            <button type="button" onClick={() => setCancelModalOpen(true)} disabled={cancelMut.isPending} className={BTN}>
              Cancel plan
            </button>
          )}
          {subStatus === "pending" && (
            <button type="button" onClick={() => cancelMut.mutate()} disabled={cancelMut.isPending} className={BTN}>
              Cancel &amp; retry
            </button>
          )}
        </div>
      </div>

      {/* ── Billing details (paid / trial) ───────────────────────────────── */}
      {billingPlan !== "none" && (
        <section aria-label="Billing details" className="overflow-hidden rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--app-border)] bg-[var(--app-nested)]/40 px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-[var(--app-text)]">Billing details</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--app-border)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--app-text-dim)]">
              <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotColor)} />
              {statusMeta.label}
            </span>
          </div>
          <dl className="grid grid-cols-1 gap-px bg-[var(--app-border)] sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Plan", `${billingPlan[0].toUpperCase()}${billingPlan.slice(1)} · ₹${Math.round(PLAN_PRICES[billingPlan] / 100)}/month`],
              ["Started on", formatDate(sub?.start_date) || "—"],
              [renewLabel, renewDate ? formatDate(renewDate) : "—"],
              [
                "Days left",
                periodDaysLeft === null ? "—" : `${periodDaysLeft} ${periodDaysLeft === 1 ? "day" : "days"}`,
              ],
              ["Autopay", autopayLabel],
              [
                "Next charge",
                autopayOn && renewDate
                  ? `₹${Math.round(PLAN_PRICES[billingPlan] / 100)} on ${formatDate(renewDate)}`
                  : "No automatic charge",
              ],
              ["Last payment", lastPaid ? `${inr(lastPaid.amount)} on ${formatDate(lastPaid.created_at)}` : "—"],
              ["Last payment ID", lastPaid ? null : "—"],
            ].map(([k, v]) => (
              <div key={k as string} className="min-w-0 bg-[var(--app-card)] px-5 py-3.5">
                <dt className="text-[12px] text-[var(--app-text-dim)]">{k}</dt>
                <dd className="mt-1 truncate text-[13px] text-[var(--app-text)]">
                  {v ?? <CopyValue value={lastPaid?.razorpay_payment_id || lastPaid?.transaction_id} />}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* ── Plans ──────────────────────────────────────────────────────────── */}
      <section
        aria-label="Plans"
        className="grid grid-cols-1 gap-1.5 rounded-2xl border border-[var(--app-border)] bg-black/20 p-1.5 md:grid-cols-3 [html.light_&]:bg-[var(--app-nested)]"
      >
        {TIERS.map(({ tier, label }) => {
          const isCurrent = billingPlan === tier;
          const featured =
            billingPlan !== "none" ? isCurrent : tier === (!entitled && billingPlan === "none" ? "starter" : "pro");
          const higher = RANK[tier] > RANK[billingPlan];
          const meta = PRICING_PLANS.find((p) => p.id === tier);
          const offersTrial = tier === "starter" && !entitled && billingPlan === "none";
          const isPending = createOrderMut.isPending && createOrderMut.variables === tier;
          return (
            <div
              key={tier}
              className={cn(
                "flex flex-col rounded-xl border p-5",
                featured
                  ? "border-[var(--app-border-strong)] bg-[var(--app-card)] shadow-[0_1px_3px_rgba(0,0,0,0.08)] [html.dark_&]:shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_4px_12px_rgba(0,0,0,0.35)]"
                  : "border-transparent"
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {(() => {
                    const Icon = PLAN_ICON[tier];
                    return (
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] text-[var(--app-text-dim)]" aria-hidden>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                    );
                  })()}
                  <h3 className="text-[14px] font-semibold text-[var(--app-text)]">{label} plan</h3>
                </div>
                <span className="text-[14px] tabular-nums text-[var(--app-text-dim)]">
                  ₹{Math.round(PLAN_PRICES[tier] / 100)}/mth
                </span>
              </div>

              <ul className="mt-4 flex-1 space-y-2.5">
                {offersTrial && (
                  <li className="flex items-start gap-2.5 text-[13px] text-[var(--app-text)]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
                    7-day free trial, full access
                  </li>
                )}
                {meta?.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-[13px] text-[var(--app-text-dim)]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5">
                {offersTrial ? (
                  <button type="button" onClick={() => startTrialMut.mutate()} disabled={startTrialMut.isPending} className={PLAN_BTN}>
                    {startTrialMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Start free trial"}
                  </button>
                ) : isCurrent ? (
                  <button type="button" disabled className={cn(PLAN_BTN, "cursor-default font-normal text-[var(--app-text-dim)]")}>
                    Current plan
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenPlanModal(tier, label)}
                    disabled={createOrderMut.isPending}
                    className={PLAN_BTN}
                  >
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : higher ? "Switch to this plan" : "Downgrade to this plan"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* ── Previous invoices ──────────────────────────────────────────────── */}
      <section aria-label="Previous invoices" className="space-y-4">
        <h2 className="text-[15px] font-semibold text-[var(--app-text)]">Previous invoices</h2>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div role="tablist" aria-label="Filter invoices" className="inline-flex self-start rounded-lg border border-[var(--app-border)] bg-[var(--app-nested)]/50 p-0.5">
            {([
              ["all", "View all"],
              ["paid", "Paid"],
              ["refunded", "Refunded"],
              ["unpaid", "Not paid"],
            ] as const).map(([key, text]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={statusFilter === key}
                onClick={() => {
                  setStatusFilter(key);
                  setPage(1);
                }}
                className={cn(
                  "h-8 rounded-md px-3 text-[13px] font-medium transition-colors",
                  statusFilter === key
                    ? "border border-[var(--app-border)] bg-[var(--app-card)] text-[var(--app-text)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                    : "border border-transparent text-[var(--app-text-dim)] hover:text-[var(--app-text)]"
                )}
              >
                {text}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--app-text-dim)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search"
                aria-label="Search invoices"
                className="h-9 w-56 rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] pl-9 pr-3 text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-text-dim)] focus:border-[var(--app-border-strong)] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setNewestFirst((v) => !v)}
              className={cn(BTN, "h-9")}
              aria-label={newestFirst ? "Sorted by most recent" : "Sorted by oldest"}
            >
              <ListFilter className="h-4 w-4" />
              {newestFirst ? "Most recent" : "Oldest first"}
            </button>
            {selected.size > 0 ? (
              <button type="button" onClick={downloadSelected} disabled={!!downloading} className={cn(BTN, "h-9")}>
                {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CloudDownload className="h-4 w-4" />}
                Download {selected.size}
              </button>
            ) : (
              <button
                type="button"
                onClick={exportBillingCsv}
                disabled={payments.length === 0}
                className={cn(BTN, "h-9 w-9 px-0")}
                title="Export as CSV"
                aria-label="Export as CSV"
              >
                <FileSpreadsheet className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {historyQ.isLoading ? (
          <div className="border-t border-[var(--app-border)]">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-[60px] animate-pulse border-b border-[var(--app-border)] bg-[var(--app-nested)]/30" />
            ))}
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="border-t border-[var(--app-border)] px-5 py-12 text-center">
            <p className="text-[13px] font-medium text-[var(--app-text)]">
              {searchQuery || statusFilter !== "all" ? "No invoices match" : "No invoices yet"}
            </p>
            <p className="mx-auto mt-1 max-w-sm text-[13px] text-[var(--app-text-dim)]">
              {searchQuery || statusFilter !== "all"
                ? "Try another filter or clear the search."
                : "Invoices appear here after your first payment."}
            </p>
          </div>
        ) : (
          <ul className="border-t border-[var(--app-border)]">
            {currentPageRows.map((p) => {
              const st = paymentStatus(p);
              const paid = !!p.invoice_available;
              const invoiceNum =
                p.invoice_number ||
                (paid ? `Invoice ${String(p.id).replace(/-/g, "").slice(0, 8).toUpperCase()}` : null);
              const title = invoiceNum ?? `Order ${String(p.razorpay_order_id || p.id).replace(/^order_/, "").slice(0, 10)}`;
              return (
                <li key={p.id} className="border-b border-[var(--app-border)]">
                <div
                  className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-x-3 py-3.5 pl-3 pr-2 sm:grid-cols-[28px_minmax(0,1fr)_120px_100px_90px_72px] sm:gap-x-5"
                >
                  <input
                    type="checkbox"
                    aria-label={paid ? `Select ${title}` : `${title} has no invoice`}
                    checked={selected.has(p.id)}
                    disabled={!paid}
                    onChange={() => toggleSelected(p.id)}
                    className="h-4 w-4 rounded border-[var(--app-border-strong)] disabled:opacity-30"
                  />
                  <div className="min-w-0">
                    <div className={cn("truncate text-[13px] font-medium", paid ? "text-[var(--app-text)]" : "text-[var(--app-text-dim)]")} title={String(p.razorpay_order_id || p.id)}>
                      {title}
                    </div>
                    {!paid || st.label !== "Paid" ? (
                      <div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[var(--app-text-dim)]" title={p.display?.hint}>
                        <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />
                        {st.label}
                      </div>
                    ) : null}
                    <div className="mt-0.5 text-[12px] text-[var(--app-text-dim)] sm:hidden">
                      {formatDate(p.created_at)} · {inr(p.amount)}
                    </div>
                  </div>
                  <span className="hidden whitespace-nowrap text-[13px] tabular-nums text-[var(--app-text-dim)] sm:block">{formatDate(p.created_at)}</span>
                  <span className="hidden text-[13px] text-[var(--app-text-dim)] sm:block"><span className="capitalize">{p.plan ? String(p.plan).toLowerCase() : "starter"}</span> plan</span>
                  <span className="hidden text-[13px] tabular-nums text-[var(--app-text-dim)] sm:block">{inr(p.amount)}</span>
                  <div className="flex justify-end gap-0.5">
                    <button
                      type="button"
                      onClick={() => setOpenRow((cur) => (cur === p.id ? null : p.id))}
                      className={ICON_BTN}
                      aria-expanded={openRow === p.id}
                      aria-label={`${openRow === p.id ? "Hide" : "Show"} details for ${title}`}
                      title="Transaction details"
                    >
                      <ChevronDown className={cn("h-4 w-4 transition-transform", openRow === p.id && "rotate-180")} />
                    </button>
                    {paid ? (
                      <button
                        type="button"
                        onClick={() => downloadInvoice(p)}
                        disabled={downloading === p.id}
                        className={ICON_BTN}
                        title="Download PDF"
                        aria-label={`Download ${title}`}
                      >
                        {downloading === p.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CloudDownload className="h-[18px] w-[18px]" />}
                      </button>
                    ) : (
                      <span className="inline-flex h-8 w-8 items-center justify-center text-[var(--app-text-dim)] opacity-40" title="Only paid orders have an invoice">
                        <CloudDownload className="h-[18px] w-[18px]" />
                      </span>
                    )}
                  </div>
                </div>
                {openRow === p.id && (
                  <dl className="mb-3.5 ml-3 mr-2 grid grid-cols-1 gap-x-8 gap-y-3 rounded-lg bg-[var(--app-nested)]/50 px-4 py-3.5 sm:ml-[52px] sm:grid-cols-2 lg:grid-cols-3">
                    {([
                      ["Status", <span key="s" className="inline-flex items-center gap-1.5"><span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />{st.label}</span>],
                      ["Date & time", formatDateTime(p.created_at)],
                      ["Amount", `${inr(p.amount)} ${p.currency || "INR"}`],
                      ["Plan", <span key="p"><span className="capitalize">{p.plan ? String(p.plan).toLowerCase() : "starter"}</span> plan · monthly</span>],
                      [
                        "Billing period",
                        p.billing_period ||
                          (paid && p.created_at
                            ? `${formatDate(p.created_at)} – ${formatDate(new Date(new Date(p.created_at).getTime() + 30 * 86_400_000).toISOString())}`
                            : "—"),
                      ],
                      ["Invoice number", paid ? invoiceNum : "Not issued (unpaid)"],
                      ["Payment ID", <CopyValue key="pid" value={p.razorpay_payment_id} />],
                      ["Order ID", <CopyValue key="oid" value={p.razorpay_order_id} />],
                      ...(p.refund_amount ? [["Refunded", inr(p.refund_amount)] as const] : []),
                    ] as const).map(([k, v]) => (
                      <div key={k} className="min-w-0">
                        <dt className="text-[12px] text-[var(--app-text-dim)]">{k}</dt>
                        <dd className="mt-0.5 truncate text-[13px] text-[var(--app-text)]">{v}</dd>
                      </div>
                    ))}
                    {p.display?.hint && !paid && (
                      <p className="text-[12px] text-[var(--app-text-dim)] sm:col-span-2 lg:col-span-3">{p.display.hint}</p>
                    )}
                  </dl>
                )}
                </li>
              );
            })}
          </ul>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between text-[13px] text-[var(--app-text-dim)]">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button type="button" disabled={page === 1} onClick={() => setPage((n) => Math.max(1, n - 1))} className={BTN}>
                Previous
              </button>
              <button type="button" disabled={page === totalPages} onClick={() => setPage((n) => Math.min(totalPages, n + 1))} className={BTN}>
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ── PLAN CHANGE CONFIRMATION MODAL ─────────────────────────────────── */}
      <Dialog
        open={planConfirmModal.isOpen}
        onOpenChange={(open) =>
          setPlanConfirmModal((prev) => ({ ...prev, isOpen: open }))
        }
      >
        <DialogContent className="sm:max-w-md bg-zinc-900 border-zinc-800 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-white">
              {planConfirmModal.isUpgrade ? "Upgrade Subscription" : "Change Subscription"}
            </DialogTitle>
            <DialogDescription className="text-sm text-zinc-400 mt-2">
              You are about to switch to the{" "}
              <strong className="text-white capitalize">
                {planConfirmModal.label} Plan
              </strong>{" "}
              at{" "}
              <strong className="text-white">
                {inr(PLAN_PRICES[planConfirmModal.tier])} / month
              </strong>
              .
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-3">
            <div className="p-3.5 rounded-lg border border-zinc-800 bg-zinc-950/60 space-y-2 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Selected Plan:</span>
                <span className="font-semibold text-zinc-200 capitalize">
                  Applivo {planConfirmModal.label}
                </span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Billing Period:</span>
                <span className="text-zinc-200">Monthly</span>
              </div>
              <div className="flex justify-between text-zinc-400 border-t border-zinc-800 pt-2">
                <span>Due Today:</span>
                <span className="text-sm font-bold text-white">
                  {inr(PLAN_PRICES[planConfirmModal.tier])}
                </span>
              </div>
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Payment will be processed securely via Razorpay. Your daily quotas and AI analysis budgets will update immediately upon successful payment.
            </p>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <button
              type="button"
              onClick={() => setPlanConfirmModal((prev) => ({ ...prev, isOpen: false }))}
              className="px-4 py-2 rounded-lg border border-zinc-700 bg-transparent text-sm font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmPlanChange}
              className="px-4 py-2 rounded-lg bg-white text-zinc-950 text-sm font-semibold hover:bg-zinc-200 transition-colors shadow"
            >
              Proceed to Checkout
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── CANCEL SUBSCRIPTION CONFIRMATION MODAL (MONOCHROME) ───────────────── */}
      <Dialog open={cancelModalOpen} onOpenChange={setCancelModalOpen}>
        <DialogContent className="sm:max-w-md bg-zinc-900 border-zinc-800 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-white">
              Cancel Subscription?
            </DialogTitle>
            <DialogDescription className="text-sm text-zinc-400 mt-2">
              Are you sure you want to cancel your Applivo subscription?
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-3">
            <div className="p-3.5 rounded-lg border border-zinc-700 bg-zinc-800/40 text-xs text-zinc-300 space-y-1">
              <p className="font-semibold text-zinc-100">
                Access remains active until cycle end
              </p>
              <p className="text-zinc-400 leading-relaxed">
                You will retain all automated applications and AI benefits until{" "}
                <strong className="text-zinc-200">
                  {sub?.end_date ? formatDate(sub.end_date) : "the end of your current period"}
                </strong>
                . After that, your account will switch to inactive.
              </p>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <button
              type="button"
              onClick={() => setCancelModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-zinc-700 bg-transparent text-sm font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
            >
              Keep My Subscription
            </button>
            <button
              type="button"
              onClick={() => cancelMut.mutate()}
              disabled={cancelMut.isPending}
              className="px-4 py-2 rounded-lg border border-zinc-700 bg-zinc-800 text-white text-sm font-semibold hover:bg-zinc-700 transition-colors shadow-sm disabled:opacity-50"
            >
              {cancelMut.isPending ? "Cancelling…" : "Confirm Cancellation"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

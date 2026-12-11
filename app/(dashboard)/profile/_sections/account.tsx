"use client";

import React from "react";
import Link from "next/link";
import { Copy, CreditCard, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { buttonCls } from "@/components/settings/controls";

interface AccountDetailsSectionProps {
  user: any;
  profile: any;
  /** The `/subscriptions/current` response: `{ active, subscription: { plan, status, end_date, ... } }`. */
  subscription?: any;
}

function formatDate(iso?: string | null, withTime = false): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  });
}

function Card({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
      <header className="flex items-center justify-between gap-4 border-b border-[var(--app-border)] bg-[var(--app-nested)]/40 px-5 py-3.5">
        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold tracking-tight text-[var(--app-text)]">{title}</h3>
          {description && <p className="mt-0.5 text-[12px] text-[var(--app-text-dim)]">{description}</p>}
        </div>
        {action}
      </header>
      <dl>{children}</dl>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-dashed border-[var(--app-border)] px-5 py-3.5 last:border-b-0 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-6">
      <dt className="text-[13px] text-[var(--app-text-dim)]">{label}</dt>
      <dd className="min-w-0 break-words text-[13px] text-[var(--app-text)]">{children}</dd>
    </div>
  );
}

const Dim = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[var(--app-text-dim)]">{children}</span>
);

const SUB_LABEL: Record<string, string> = {
  active: "Active",
  trial: "Free trial",
  pending: "Payment pending",
  cancelled: "Cancelled",
  expired: "Expired",
  failed: "Payment failed",
};

export function AccountDetailsSection({ user, subscription }: AccountDetailsSectionProps) {
  const sub = subscription?.subscription ?? null;
  const status = String(sub?.status ?? "").toLowerCase();
  const plan = sub?.plan && sub.plan !== "none" ? String(sub.plan) : null;
  const entitled = status === "active" || status === "trial";
  const renewOn = formatDate(sub?.trial_end_date && status === "trial" ? sub.trial_end_date : sub?.end_date);

  const copyId = () => {
    if (!user?.id) return;
    navigator.clipboard?.writeText(String(user.id)).then(
      () => toast.success("Support ID copied"),
      () => toast.error("Could not copy")
    );
  };

  return (
    <div className="space-y-6">
      <Card title="Sign-in" description="Private to you. Never shared with recruiters.">
        <Row label="Email">
          <span className="inline-flex flex-wrap items-center gap-2">
            {user?.email || <Dim>—</Dim>}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--app-border)] px-2 py-0.5 text-[11.5px] text-[var(--app-text-dim)]">
              <span className={cn("h-1.5 w-1.5 rounded-full", user?.is_verified ? "bg-emerald-500" : "bg-amber-500")} />
              {user?.is_verified ? "Verified" : "Not verified"}
            </span>
          </span>
        </Row>
        <Row label="Member since">{formatDate(user?.created_at) ?? <Dim>—</Dim>}</Row>
        <Row label="Last sign-in">{formatDate(user?.last_login_at, true) ?? <Dim>Not recorded</Dim>}</Row>
        <Row label="Password & sessions">
          <Link href="/security" className="text-[var(--app-text)] underline decoration-[var(--app-border-strong)] underline-offset-4 hover:decoration-[var(--app-text)]">
            Open security settings
          </Link>
        </Row>
      </Card>

      <Card
        title="Plan"
        action={
          <Link href="/subscription" className={cn(buttonCls, "shrink-0")}>
            <CreditCard className="h-3.5 w-3.5" />
            Plans &amp; billing
          </Link>
        }
      >
        <Row label="Current plan">
          {plan ? <span className="capitalize">{plan}</span> : <Dim>No plan</Dim>}
        </Row>
        <Row label="Status">
          {status && SUB_LABEL[status] ? SUB_LABEL[status] : <Dim>Not subscribed</Dim>}
        </Row>
        {entitled && (
          <Row label={status === "trial" ? "Trial ends" : "Renews on"}>{renewOn ?? <Dim>—</Dim>}</Row>
        )}
        {entitled && <Row label="Autopay">{sub?.autopay_enabled ? "On" : "Off"}</Row>}
        {entitled && sub?.daily_limit ? (
          <Row label="Daily applications">{sub.daily_limit} per day</Row>
        ) : null}
      </Card>

      <Card title="What recruiters see" description="Sent only with applications Applivo submits for you.">
        <Row label="Shared">Only the profile details and resume that each application form asks for</Row>
        <Row label="Never shared">Your password, plan, billing details or this account page</Row>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[12px] text-[var(--app-text-dim)]">
        <span className="inline-flex items-center gap-1.5">
          {user?.is_superuser && (
            <>
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin access ·
            </>
          )}
          Support ID: <span className="font-mono">{user?.id ? String(user.id).slice(0, 8) : "—"}</span>
          {user?.id && (
            <button type="button" onClick={copyId} className="rounded p-0.5 hover:text-[var(--app-text)]" aria-label="Copy support ID">
              <Copy className="h-3 w-3" />
            </button>
          )}
        </span>
        <span>Quote this ID if you contact support.</span>
      </div>
    </div>
  );
}

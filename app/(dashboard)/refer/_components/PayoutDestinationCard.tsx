"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { referralsApi, type ReferralOverview } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { ACCENT_BTN, ACCENT_BTN_STYLE, BTN, H2, INPUT, LABEL, PANEL, SUB } from "./ui";

interface PayoutDestinationCardProps {
  payoutProfile?: ReferralOverview["payout_profile"];
  onSaved: () => Promise<void>;
}

export function PayoutDestinationCard({
  payoutProfile,
  onSaved,
}: PayoutDestinationCardProps) {
  const [editing, setEditing] = useState(!payoutProfile);
  const [payoutType, setPayoutType] = useState<"upi" | "bank">("upi");
  const [upiId, setUpiId] = useState("");
  const [holderName, setHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [bankName, setBankName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (payoutProfile) {
      setPayoutType(payoutProfile.payout_type || "upi");
      setUpiId(payoutProfile.upi_id || "");
      setHolderName(payoutProfile.account_holder_name || "");
      setAccountNumber(payoutProfile.account_number || "");
      setIfscCode(payoutProfile.ifsc_code || "");
      setBankName(payoutProfile.bank_name || "");
      setEditing(false);
    } else {
      setEditing(true);
    }
  }, [payoutProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (payoutType === "upi") {
        if (!upiId.trim() || !upiId.includes("@")) {
          toast.error("Please enter a valid UPI ID (e.g. username@bank)");
          setSaving(false);
          return;
        }
        await referralsApi.savePayoutProfile({
          payout_type: "upi",
          upi_id: upiId.trim(),
        });
      } else {
        if (!holderName.trim()) {
          toast.error("Account holder name is required");
          setSaving(false);
          return;
        }
        if (!accountNumber.trim() || accountNumber.trim().length < 9) {
          toast.error("Valid bank account number is required (min 9 digits)");
          setSaving(false);
          return;
        }
        if (!ifscCode.trim() || ifscCode.trim().length !== 11) {
          toast.error("Valid 11-character IFSC code is required (e.g. HDFC0001234)");
          setSaving(false);
          return;
        }
        await referralsApi.savePayoutProfile({
          payout_type: "bank",
          account_holder_name: holderName.trim(),
          account_number: accountNumber.trim(),
          ifsc_code: ifscCode.trim().toUpperCase(),
          bank_name: bankName.trim() || "Bank",
        });
      }
      toast.success("Payout destination saved successfully");
      setEditing(false);
      await onSaved();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save payout destination"));
    } finally {
      setSaving(false);
    }
  };

  const masked = (v?: string | null) => (v && v.length > 4 ? `•••• ${v.slice(-4)}` : v || "");

  return (
    <section aria-label="Where to send your rewards" className={cn(PANEL, "overflow-hidden")}>
      <div className="flex items-start justify-between gap-3 px-5 pb-3.5 pt-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className={H2}>Payout account</h2>
            <span
              className={cn(
                "rounded-md px-2 py-0.5 text-[12px] font-medium",
                payoutProfile
                  ? "bg-emerald-500/10 text-emerald-500 [html.light_&]:text-emerald-700"
                  : "bg-red-500/10 text-red-400 [html.light_&]:text-red-600",
              )}
            >
              {payoutProfile ? "Added" : "Not added"}
            </span>
          </div>
          <p className={cn(SUB, "mt-1")}>Rewards are sent here. Add a UPI ID (fastest) or a bank account.</p>
        </div>
        {payoutProfile && !editing && (
          <button type="button" onClick={() => setEditing(true)} className={BTN + " h-8 shrink-0"}>
            Edit
          </button>
        )}
      </div>

      {!editing && payoutProfile ? (
        <dl className="grid gap-px border-t border-[var(--app-border)] bg-[var(--app-border)] sm:grid-cols-2">
          <div className="bg-[var(--app-card)] px-5 py-3">
            <dt className="text-[12px] text-[var(--app-text-dim)]">Method</dt>
            <dd className="mt-1 text-[13px] text-[var(--app-text)]">
              {payoutProfile.payout_type === "upi" ? "UPI" : "Bank account"}
            </dd>
          </div>
          <div className="min-w-0 bg-[var(--app-card)] px-5 py-3">
            <dt className="text-[12px] text-[var(--app-text-dim)]">
              {payoutProfile.payout_type === "upi" ? "UPI ID" : "Account"}
            </dt>
            <dd className="mt-1 truncate text-[13px] text-[var(--app-text)]">
              {payoutProfile.payout_type === "upi"
                ? payoutProfile.upi_id
                : `${payoutProfile.bank_name || "Bank"} · ${masked(payoutProfile.account_number)} · ${payoutProfile.ifsc_code}`}
            </dd>
          </div>
        </dl>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 px-5 pb-5">
          <div className="inline-flex rounded-lg border border-[var(--app-border)] bg-[var(--app-nested)]/50 p-0.5" role="tablist">
            {(["upi", "bank"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={payoutType === t}
                onClick={() => setPayoutType(t)}
                className={cn(
                  "h-8 rounded-md px-3 text-[13px] font-medium transition-colors",
                  payoutType === t
                    ? "bg-[var(--app-card)] text-[var(--app-text)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                    : "text-[var(--app-text-dim)] hover:text-[var(--app-text)]",
                )}
              >
                {t === "upi" ? "UPI (faster)" : "Bank account"}
              </button>
            ))}
          </div>

          {payoutType === "upi" ? (
            <div className="max-w-md space-y-1.5">
              <label htmlFor="payout-upi-id" className={LABEL}>UPI ID</label>
              <input
                id="payout-upi-id"
                type="text"
                required
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="name@okhdfcbank"
                className={INPUT}
              />
              <p className="text-[12px] text-[var(--app-text-dim)]">Make sure it can receive payments.</p>
            </div>
          ) : (
            <div className="grid max-w-xl gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="payout-holder-name" className={LABEL}>Account holder name</label>
                <input id="payout-holder-name" type="text" required value={holderName} onChange={(e) => setHolderName(e.target.value)} placeholder="As on your passbook" className={INPUT} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="payout-account-num" className={LABEL}>Account number</label>
                <input id="payout-account-num" type="text" inputMode="numeric" required value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} placeholder="Account number" className={INPUT} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="payout-ifsc" className={LABEL}>IFSC code</label>
                <input id="payout-ifsc" type="text" required maxLength={11} value={ifscCode} onChange={(e) => setIfscCode(e.target.value.toUpperCase())} placeholder="HDFC0001234" className={INPUT + " uppercase"} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="payout-bank-name" className={LABEL}>Bank name (optional)</label>
                <input id="payout-bank-name" type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="HDFC Bank, SBI…" className={INPUT} />
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button type="submit" disabled={saving} className={ACCENT_BTN} style={ACCENT_BTN_STYLE}>
              {saving ? "Saving…" : "Save"}
            </button>
            {payoutProfile && editing && (
              <button type="button" onClick={() => setEditing(false)} className={BTN}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}

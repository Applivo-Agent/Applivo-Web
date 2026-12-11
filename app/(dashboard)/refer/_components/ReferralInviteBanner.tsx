"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, Lock, Send, Share2 } from "lucide-react";
import { toast } from "sonner";
import { ACCENT_BTN, ACCENT_BTN_STYLE } from "./ui";

interface Props {
  shareUrl: string;
  referralCode?: string | null;
  isEligible: boolean;
  loading: boolean;
  onCopyLink: () => void;
  copiedLink: boolean;
  onWhatsAppShare: () => void;
  onNativeShare: () => void;
  hasNativeShare: boolean;
}

/** An opened gift with a floating lid, soft balloons and a ₹ coin, in the banner's pastel palette. Drawn in code. */
function GiftArt() {
  return (
    <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
      {/* soft background bubbles */}
      <circle cx="96" cy="128" r="26" fill="#ece6ff" />
      <circle cx="292" cy="200" r="18" fill="#dccffd" />
      <circle cx="248" cy="40" r="6" fill="#f1ecff" />
      {/* sparkles and dots */}
      <path d="M70 66l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#8b6cf5" />
      <path d="M284 150l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="#8b6cf5" />
      <circle cx="98" cy="112" r="6" fill="#ffffff" />
      <circle cx="60" cy="176" r="6" fill="#8b6cf5" />
      <circle cx="270" cy="114" r="11" fill="#8b6cf5" />

      {/* balloons peeking out of the box */}
      <circle cx="172" cy="200" r="44" fill="#5cc3f2" />
      <circle cx="214" cy="184" r="24" fill="#7cc46a" />

      {/* open box */}
      <g transform="rotate(-10 190 214)">
        <rect x="130" y="186" width="122" height="60" rx="6" fill="#7b4fe8" />
        <rect x="174" y="186" width="56" height="60" fill="#9466f4" />
        <rect x="190" y="186" width="14" height="60" fill="#ffffff" />
      </g>

      {/* floating lid with bow */}
      <g transform="rotate(26 196 92)">
        <rect x="134" y="74" width="128" height="40" rx="7" fill="#7b4fe8" />
        <rect x="174" y="74" width="88" height="40" rx="7" fill="#9466f4" />
        <rect x="200" y="74" width="16" height="40" fill="#ffffff" />
        <path d="M208 74c-8-20-34-26-40-14-5 10 16 16 40 14z" fill="#fbbf24" />
        <path d="M208 74c8-20 34-26 40-14 5 10-16 16-40 14z" fill="#fcd34d" />
      </g>

      {/* ₹ coin */}
      <circle cx="104" cy="70" r="17" fill="#fcd34d" />
      <circle cx="104" cy="70" r="12" fill="#fde68a" />
      <text x="104" y="76" textAnchor="middle" fontSize="15" fontWeight="700" fill="#b7791f" fontFamily="Inter, Arial, sans-serif">
        ₹
      </text>
    </svg>
  );
}

export function ReferralInviteBanner({
  shareUrl,
  referralCode,
  isEligible,
  loading,
  onCopyLink,
  copiedLink,
  onWhatsAppShare,
  onNativeShare,
  hasNativeShare,
}: Props) {
  const [copiedCode, setCopiedCode] = useState(false);
  const locked = !loading && !isEligible;

  const copyCode = async () => {
    if (!referralCode) return;
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopiedCode(true);
      toast.success("Referral code copied");
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      toast.error("Could not copy the code");
    }
  };

  return (
    <section
      aria-label="Invite friends"
      className="relative overflow-hidden rounded-2xl"
      style={{ background: "#e6e3fc" }}
    >
      <div className="relative z-10 max-w-[560px] px-6 py-6 sm:px-8 sm:py-7">
        <h1 data-hero-title className="font-bold text-[#111827]">
          Invite friends and earn
          <br />
          up to <span className="text-[#5b47e0]">₹200</span> each
        </h1>
        <p className="mt-2 text-[13px] text-[#374151]">
          {locked
            ? "Your link unlocks once you’re on a paid plan."
            : "Just give them this link. You’re paid when they buy a plan."}
        </p>

        {/* link box with the button inside */}
        <div className="mt-4 flex max-w-[480px] items-center gap-2 rounded-lg border border-[#d9d4f7] p-1 pl-3 shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
          style={{ background: "#ffffff" }}>
          {locked ? (
            <Lock className="h-4 w-4 shrink-0 text-[#6b7280]" />
          ) : null}
          <input
            readOnly
            value={loading ? "Loading…" : locked ? "Available on a paid plan" : shareUrl}
            aria-label="Your referral link"
            onFocus={(e) => !locked && e.currentTarget.select()}
            className="min-w-0 flex-1 bg-transparent font-mono text-[13px] outline-none"
            style={{ color: "#111827", background: "transparent" }}
          />
          {locked ? (
            <Link href="/subscription" className={ACCENT_BTN + " shrink-0"} style={ACCENT_BTN_STYLE}>
              See plans
            </Link>
          ) : (
            <button type="button" onClick={onCopyLink} disabled={loading} style={ACCENT_BTN_STYLE} className={ACCENT_BTN + " shrink-0"}>
              {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedLink ? "Copied" : "Copy"}
            </button>
          )}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-[#4b5563]">
          {/* The code does the same job as the link, so it stays hidden while the link is locked. */}
          {referralCode && !locked && (
            <button type="button" onClick={copyCode} className="inline-flex items-center gap-1.5 hover:text-[#111827]" title="Copy code">
              Code <span className="font-mono font-semibold tracking-wider text-[#111827]">{referralCode}</span>
              {copiedCode ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            </button>
          )}
          {!locked && (
            <>
              <button type="button" onClick={onWhatsAppShare} className="inline-flex items-center gap-1.5 hover:text-[#111827]">
                <Send className="h-3.5 w-3.5" /> WhatsApp
              </button>
              <button type="button" onClick={onNativeShare} className="inline-flex items-center gap-1.5 hover:text-[#111827]">
                <Share2 className="h-3.5 w-3.5" /> {hasNativeShare ? "Share" : "Copy link"}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-0 right-4 hidden h-[200px] w-[290px] md:block lg:right-16">
        <GiftArt />
      </div>
    </section>
  );
}

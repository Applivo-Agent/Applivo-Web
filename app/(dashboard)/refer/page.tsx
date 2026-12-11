"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { referralsApi, type ReferralOverview, type ReferralActivity } from "@/lib/api";
import { PRODUCTION_SITE_ORIGIN, resolveSiteUrl } from "@/lib/url-config";
import { getErrorMessage } from "@/lib/utils";

import { ReferralInviteBanner } from "./_components/ReferralInviteBanner";
import { ReferralBenefits } from "./_components/ReferralBenefits";
import { ReferralStats } from "./_components/ReferralStats";
import { PayoutDestinationCard } from "./_components/PayoutDestinationCard";
import { ReferralActivityCard } from "./_components/ReferralActivityCard";

export default function ReferPage() {
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [overview, setOverview] = useState<ReferralOverview | null>(null);
  const [activity, setActivity] = useState<ReferralActivity[]>([]);
  const [hasNativeShare, setHasNativeShare] = useState(false);

  const loadData = async () => {
    try {
      const [overviewRes, activityRes] = await Promise.all([
        referralsApi.getOverview(),
        referralsApi.getActivity(),
      ]);
      setOverview(overviewRes.data);
      setActivity(activityRes.data);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load referral details"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      setHasNativeShare(true);
    }
  }, []);

  const shareUrl =
    overview?.referral_link ||
    (overview?.referral_code
      ? `${resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL })}/register?ref=${overview.referral_code}`
      : PRODUCTION_SITE_ORIGIN);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Referral link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Join Applivo — AI-Powered Career Automation",
          text: "Accelerate your job search, resume tailoring, and interview applications with Applivo AI.",
          url: shareUrl,
        });
      } catch {
        // User dismissed system share dialog
      }
    } else {
      await handleCopyLink();
    }
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `Accelerate your job search and applications with Applivo AI! Sign up using my referral link:\n${shareUrl}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  const isEligible = Boolean(overview?.is_eligible);

  return (
    <div className="dash-page w-full min-w-0 space-y-5 pb-16">
      <ReferralInviteBanner
        shareUrl={shareUrl}
        referralCode={overview?.referral_code}
        isEligible={isEligible}
        loading={loading}
        onCopyLink={handleCopyLink}
        copiedLink={copied}
        onWhatsAppShare={handleWhatsAppShare}
        onNativeShare={handleNativeShare}
        hasNativeShare={hasNativeShare}
      />

      <ReferralBenefits />

      <ReferralStats metrics={overview?.metrics} />

      <PayoutDestinationCard payoutProfile={overview?.payout_profile} onSaved={loadData} />

      <ReferralActivityCard activity={activity} loading={loading} />

      <p className="mx-auto max-w-2xl text-center text-[12px] leading-relaxed text-[var(--app-text-dim)]">
        You earn once per friend, and only when they buy a paid plan. If that purchase is refunded, its reward is cancelled.
      </p>
    </div>
  );
}

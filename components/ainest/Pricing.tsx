"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PRICING_PLANS, type PricingPlan } from "@/lib/pricing-data";

/* Per-plan copy for the card layout: the eyebrow above each feature list and
   the button label. Plans, prices and features come from pricing-data. */
const CARD_COPY: Record<PricingPlan["id"], { listLabel: string; cta: string }> = {
  starter: { listLabel: "Get started with", cta: "Start 7-day free trial" },
  pro: { listLabel: "Everything in Starter, plus", cta: "Go Pro" },
  premium: { listLabel: "Everything in Pro, plus", cta: "Get Premium" },
};

export function PlanCard({ plan, isLoggedIn }: { plan: PricingPlan; isLoggedIn: boolean }) {
  const featured = plan.isPopular;
  const copy = CARD_COPY[plan.id];
  const href = isLoggedIn ? "/subscription" : `/register?plan=${plan.id}`;

  return (
    <div className="relative flex h-full flex-col rounded-[20px] border border-[#ffffff]/[0.08] bg-[#111111] p-1 [html.light_&]:border-transparent [html.light_&]:bg-[#ececee]">
      {/* Raised panel: name, price, action. Its shadows are written as [box-shadow:..] because globals.css flattens every
          "shadow-[..]" on the light home page. */}
      <div
        className={`relative rounded-[16px] border border-[#ffffff]/[0.07] bg-gradient-to-b from-[#1c1c1c] to-[#181818] px-5 pb-5 pt-4 [html.light_&]:border-[#ffffff] [html.light_&]:from-[#ffffff] [html.light_&]:to-[#f8f8f9] ${
          featured
            ? "[box-shadow:0_26px_44px_-20px_rgba(0,0,0,0.95)] [html.light_&]:[box-shadow:0_26px_40px_-22px_rgba(24,24,27,0.4)]"
            : "[box-shadow:0_10px_24px_-18px_rgba(0,0,0,0.9)] [html.light_&]:[box-shadow:0_8px_20px_-16px_rgba(24,24,27,0.22)]"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[17px] font-medium leading-[1.25] tracking-[-0.02em] text-[#fafafa] [html.light_&]:text-[#0f1115]">{plan.name}</h3>
          {featured && (
            <span className="rounded-full bg-[#ffffff]/[0.09] px-1.5 text-[10px] font-medium leading-[18px] text-[#d4d4d4] [html.light_&]:bg-[#0f1115]/[0.06] [html.light_&]:text-[#3f3f46]">
              Most popular
            </span>
          )}
        </div>
        <div className="mt-2 flex items-start gap-1.5">
          {plan.hasTrial && (
            <s className="relative mr-1 mt-[7px] text-[15px] font-medium leading-none tracking-tight text-[#71717a] no-underline">
              <span className="sr-only">Usually </span>₹{plan.monthlyPrice}
              <span aria-hidden className="absolute -left-[3px] -right-[3px] top-1/2 h-[1.5px] -rotate-[10deg] rounded-full bg-[#fafafa] [html.light_&]:bg-[#18181b]" />
            </s>
          )}
          <span className="text-[28px] font-medium leading-none tracking-[-0.03em] text-[#fafafa] [html.light_&]:text-[#0f1115]">
            ₹{plan.hasTrial ? 0 : plan.monthlyPrice}
          </span>
          <span className="text-[12.5px] leading-[1.4] text-[#d4d4d4] [html.light_&]:text-[#27272a]">{plan.hasTrial ? `for ${plan.trialDays} days` : "/month"}</span>
        </div>
        <p className="mt-1.5 text-[11.5px] leading-[16px] text-[#8a8a8a] [html.light_&]:text-[#71717a]">
          {plan.hasTrial ? `Then ₹${plan.monthlyPrice}/month · Cancel anytime` : "Billed monthly · Cancel anytime"}
        </p>

        <Link
          href={href}
          className={`mt-3 flex h-[38px] w-full items-center justify-center gap-1.5 rounded-full text-[13px] font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a1a1aa] ${
            featured
              ? "bg-[#fafafa] text-[#0a0a0a] [box-shadow:0_14px_26px_-12px_rgba(255,255,255,0.28)] hover:bg-[#ffffff] [html.light_&]:bg-[#0b0c12] [html.light_&]:text-[#ffffff] [html.light_&]:[box-shadow:0_16px_24px_-10px_rgba(11,12,18,0.55)] [html.light_&]:hover:bg-[#1c1d25]"
              : "bg-[#ffffff]/[0.08] text-[#fafafa] hover:bg-[#ffffff]/[0.13] [html.light_&]:bg-[#ededef] [html.light_&]:text-[#0f1115] [html.light_&]:hover:bg-[#e3e3e6]"
          }`}
        >
          {copy.cta}
          {!featured && <ArrowRight className="h-3.5 w-3.5" aria-hidden />}
        </Link>
      </div>

      {/* Feature list */}
      <div className="flex-1 px-5 pb-6 pt-4">
        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.02em] text-[#8a8a8a] [html.light_&]:text-[#71717a]">{copy.listLabel}</p>
        <ul className="space-y-2.5">
          {plan.features.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-[13px] leading-[18px] text-[#e5e5e5] [html.light_&]:text-[#18181b]">
              <span aria-hidden className="mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#fafafa] text-[#0a0a0a] [html.light_&]:bg-[#0b0c12] [html.light_&]:text-[#ffffff]">
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
              </span>
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function SimplePricing() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem("applivo_token")));
  }, []);

  return (
    <section className="relative z-10 flex flex-col items-center overflow-hidden bg-[var(--sx-bg-0a0a0a)] px-4 py-14 sm:px-6 sm:py-16 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto mb-7 flex max-w-2xl flex-col items-center px-4 text-center sm:mb-8"
      >
        <h2 className="mb-2 text-[26px] font-semibold leading-[1.2] tracking-tight sm:text-[30px] md:text-[34px]">
          <span className="text-white">Get Started</span> <span className="text-[#77777d] [html.light_&]:text-[#a1a1aa]">Free</span>
        </h2>
        <p className="mx-auto max-w-lg text-[12.5px] leading-[1.6] text-[var(--sx-tx-a1a1aa)] sm:text-[13px]">
          Try Starter free for 7 days. Move up when you want cover letters, interview prep and follow-ups.
        </p>
      </motion.div>

      <div className="relative z-10 grid w-full max-w-[1000px] grid-cols-1 items-stretch gap-4 md:grid-cols-3">
        {PRICING_PLANS.map((plan, i) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.06 }}
            className="h-full"
          >
            <PlanCard plan={plan} isLoggedIn={isLoggedIn} />
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="mt-6 text-center"
      >
        <Link
          href="/pricing"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--sx-tx-71717a)] transition-colors hover:text-[var(--sx-tx-f5f5f5)]"
        >
          Compare all plans and features
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </motion.div>
    </section>
  );
}

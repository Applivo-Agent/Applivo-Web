"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRICING_PLANS, type PricingPlan } from "@/lib/pricing-data";

/* Per-plan copy for the card layout: the eyebrow above each feature list and
   the button label. Plans, prices and features come from pricing-data. */
const CARD_COPY: Record<PricingPlan["id"], { listLabel: string; cta: string }> = {
  starter: { listLabel: "Get started with", cta: "Start 7-day free trial" },
  pro: { listLabel: "Everything in Starter, plus", cta: "Go Pro" },
  premium: { listLabel: "Everything in Pro, plus", cta: "Get Premium" },
};

/* Monochrome gradient strength per plan: Pro is the brightest. */
const TONE: Record<PricingPlan["id"], { glow: string; glowLight: string; dot: string }> = {
  starter: {
    glow: "rgba(255,255,255,0.07)",
    glowLight: "rgba(24,24,27,0.05)",
    dot: "from-[#52525b] to-[#a1a1aa] [html.light_&]:from-[#a1a1aa] [html.light_&]:to-[#d4d4d8]",
  },
  pro: {
    glow: "rgba(255,255,255,0.16)",
    glowLight: "rgba(24,24,27,0.10)",
    dot: "from-[#d4d4d8] to-[#ffffff] [html.light_&]:from-[#18181b] [html.light_&]:to-[#52525b]",
  },
  premium: {
    glow: "rgba(255,255,255,0.11)",
    glowLight: "rgba(24,24,27,0.07)",
    dot: "from-[#71717a] to-[#e4e4e7] [html.light_&]:from-[#52525b] [html.light_&]:to-[#a1a1aa]",
  },
};

export function PlanCard({ plan, isLoggedIn }: { plan: PricingPlan; isLoggedIn: boolean }) {
  const featured = plan.isPopular;
  const copy = CARD_COPY[plan.id];
  const tone = TONE[plan.id];
  const href = isLoggedIn ? "/subscription" : `/register?plan=${plan.id}`;

  return (
    <div
      className="relative flex h-full flex-col overflow-hidden rounded-[20px] border border-white/[0.08] bg-[var(--sx-bg-0d0d10)] transition-colors duration-300 hover:border-white/[0.16]"
      style={{ ["--glow" as string]: tone.glow, ["--glow-l" as string]: tone.glowLight }}
    >
      {/* Soft corner glow, bottom right */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,var(--glow),transparent_70%)] [html.light_&]:bg-[radial-gradient(circle,var(--glow-l),transparent_70%)]"
      />

      {/* Upper block: price panel, description, action */}
      <div className="relative m-1.5 rounded-[16px] border border-white/[0.06] bg-[var(--sx-bg-141417)] p-2 shadow-[0_12px_30px_-18px_rgba(0,0,0,0.9)] [html.light_&]:shadow-[0_10px_24px_-18px_rgba(24,24,27,0.25)]">
        <div className="relative h-[112px] overflow-hidden rounded-[12px] border border-white/[0.06] bg-[var(--sx-bg-1b1b1f)] p-3.5">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--glow),transparent_60%)] [html.light_&]:bg-[radial-gradient(120%_100%_at_0%_0%,var(--glow-l),transparent_60%)]"
          />
          {featured && (
            <div
              aria-hidden
              className="pointer-events-none absolute right-0 top-0 grid grid-cols-2 opacity-60 [mask-image:linear-gradient(to_left,black,transparent)]"
            >
              {[0.06, 0, 0, 0.09, 0.07, 0, 0, 0.05].map((o, i) => (
                <span key={i} className="h-7 w-7" style={{ background: `rgba(255,255,255,${o})` }} />
              ))}
            </div>
          )}
          <div className="relative flex h-[18px] items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-[3px] bg-gradient-to-br ${tone.dot}`} />
            <h3 className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#e4e4e7] [html.light_&]:text-[#27272a]">
              {plan.name}
            </h3>
            {featured && (
              <span className="rounded-full border border-white/[0.12] px-1.5 text-[9.5px] font-medium leading-[16px] text-[#a1a1aa] [html.light_&]:text-[#52525b]">
                Most popular
              </span>
            )}
          </div>
          <div className="absolute bottom-3.5 left-3.5 flex items-baseline gap-1.5">
            {plan.hasTrial && (
              <s className="relative mr-0.5 text-[19px] font-medium leading-none tracking-tight text-[#71717a] no-underline">
                <span className="sr-only">Usually </span>₹{plan.monthlyPrice}
                <span aria-hidden className="absolute -left-[3px] -right-[3px] top-1/2 h-[1.5px] -rotate-[10deg] rounded-full bg-[#fafafa] [html.light_&]:bg-[#18181b]" />
              </s>
            )}
            <span className="text-[28px] font-semibold leading-none tracking-tight text-[#fafafa] [html.light_&]:text-[#18181b]">
              ₹{plan.hasTrial ? 0 : plan.monthlyPrice}
            </span>
            <span className="text-[13px] text-[#71717a]">{plan.hasTrial ? `for ${plan.trialDays} days` : "/month"}</span>
          </div>
        </div>

        <div className="px-1.5 pb-1.5 pt-3.5">
          <p className="min-h-[36px] text-[12.5px] leading-[1.5] text-[#d4d4d8] [html.light_&]:text-[#3f3f46]">{plan.description}</p>
          <p className="mt-1 text-[11px] leading-[18px] text-[#71717a]">
            {plan.hasTrial ? `Then ₹${plan.monthlyPrice}/month, with Chrome runs` : "Billed monthly · Cancel anytime"}
          </p>
          <Link
            href={href}
            className={`mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-full text-[12.5px] font-medium transition-colors duration-150 ${
              featured
                ? "bg-[#fafafa] text-[#0a0a0a] shadow-[0_10px_24px_-10px_rgba(255,255,255,0.3)] hover:bg-[#ffffff] [html.light_&]:bg-[#0f1115] [html.light_&]:text-[#ffffff] [html.light_&]:shadow-[0_12px_24px_-10px_rgba(15,17,21,0.55)] [html.light_&]:hover:bg-[#000000]"
                : "border border-white/[0.14] text-[#e4e4e7] hover:border-white/[0.28] hover:bg-white/[0.03] [html.light_&]:text-[#18181b]"
            }`}
          >
            {copy.cta}
            {!featured && <ArrowRight className="h-3.5 w-3.5" />}
          </Link>
        </div>
      </div>

      {/* Feature list */}
      <div className="relative flex-1 px-5 pb-5 pt-4">
        <p className="mb-3 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#71717a]">{copy.listLabel}</p>
        <ul className="space-y-2.5">
          {plan.features.map((f) => (
            <li key={f} className="text-[12.5px] leading-[1.45] text-[#d4d4d8] [html.light_&]:text-[#27272a]">
              {f}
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
        className="relative z-10 mx-auto mb-10 flex max-w-2xl flex-col items-center px-4 text-center sm:mb-12"
      >
        <h2 className="mb-3 text-[30px] font-semibold leading-[1.2] tracking-tight sm:text-[34px] md:text-[36px]">
          <span className="text-white">Start for less than</span> <span className="text-[#77777d] [html.light_&]:text-[#a1a1aa]">₹7 a day</span>
        </h2>
        <p className="mx-auto max-w-lg text-[12.5px] leading-[1.6] text-[var(--sx-tx-a1a1aa)] sm:text-[13px]">
          Try Starter free for 7 days. Move up when you want cover letters, interview prep and follow-ups.
        </p>
      </motion.div>

      <div className="relative z-10 grid w-full max-w-[940px] grid-cols-1 items-stretch gap-3.5 md:grid-cols-3 lg:gap-4">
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
        className="mt-8 text-center"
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

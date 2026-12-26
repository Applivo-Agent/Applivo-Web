"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { AgentRunBox } from "./AgentRunBox";
import { AddToChrome } from "@/components/AddToChrome";

const SUGGESTIONS = ["Find internships", "Tailor my resume", "Track applications"];

/** Heading that reveals letter by letter, each word kept together. */
function RevealText({ text, className, delay = 0 }: { text: string; className: string; delay?: number }) {
  let i = 0;
  return (
    <span className={className}>
      {text.split(" ").map((word, w) => (
        <span key={w} className="inline-block whitespace-nowrap">
          {word.split("").map((ch) => {
            const d = delay + i++ * 0.025;
            return (
              <motion.span
                key={`${w}-${i}`}
                className="inline-block"
                initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.5, delay: d, ease: [0.22, 1, 0.36, 1] }}
              >
                {ch}
              </motion.span>
            );
          })}
          {" "}
        </span>
      ))}
    </span>
  );
}

/* "25x" is measured on writing the answers only: 113 words take 130 s to type at 52 words a minute, against 3.6 s (5.0 s p95).
 * A whole application done by hand has not been timed. The FAQ says so. Evidence: docs/benchmarks/ai-optimizations.md (in the Git history until December 2026) measured 3.635 s median (5.0 s p95) for drafting a 9-question
 * screening form on OpenRouter (`openai/gpt-oss-20b`). Full browser runs execute inside the user's Chrome in Review or Authorised auto-submit mode. */
export function NovaeHero({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section className="relative bg-[var(--sx-bg-0a0a0a)] px-4 pb-16 pt-[130px] sm:px-6 sm:pt-[150px] md:px-8">
      <div className="mx-auto w-full max-w-[1200px]">
        {/* Top row: heading left, copy and button right */}
        <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12 xl:grid-cols-[1.6fr_1fr]">
          <h1 className="text-[32px] font-semibold leading-[1.1] tracking-[-0.04em] sm:text-[38px] xl:text-[44px]">
            <RevealText text="Auto-apply to internships." className="block text-[#9c9c9c] [html.light_&]:text-[#a1a1aa]" />
            <RevealText text="25x faster than applying manually." className="block text-white" delay={0.55} />
          </h1>

          <motion.div
            initial={{ y: 10 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="max-w-[480px] text-[14px] leading-[1.6] text-zinc-400 sm:text-[15px]">
              Applivo finds matching opportunities, writes application answers from your real experience, and automatically submits applications for you. Built for students, fresh graduates and early-career professionals.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href={isLoggedIn ? "/dashboard" : "/register"}
                className="inline-flex h-10 items-center gap-2.5 rounded-[10px] bg-[#ffffff] px-5 text-[14px] font-medium text-[#0a0a0a] transition-colors hover:bg-[#e9e9eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 [html.light_&]:bg-[#0f0f11] [html.light_&]:text-[#ffffff] [html.light_&]:hover:bg-[#27272a]"
              >
                {isLoggedIn ? "Go to dashboard" : "Start 7-day free trial"}
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
              </Link>
              <AddToChrome />
            </div>
          </motion.div>
        </div>

        {/* Photo card with the glass prompt box */}
        <motion.div
          initial={{ y: 16 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-10 flex h-[380px] items-center justify-center overflow-hidden rounded-[24px] bg-[#000000] sm:h-[430px] lg:h-[470px] [html.light_&]:bg-[#f4f4f5] [html.light_&]:ring-1 [html.light_&]:ring-[#0f0f11]/[0.06]"
        >
          <motion.div
            className="absolute inset-0"
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.2, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src="/hero/ring.jpg"
              alt=""
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1200px"
              className="pointer-events-none select-none object-cover object-[55%_0%] [html.light_&]:hidden"
            />
            <Image
              src="/hero/ring-light.jpg"
              alt=""
              fill
              sizes="(max-width: 1200px) 100vw, 1200px"
              className="pointer-events-none hidden select-none object-cover object-[55%_0%] [html.light_&]:block"
            />
          </motion.div>

          <div className="relative z-10 mt-16 w-full max-w-[580px] px-4 sm:mt-24">
            <AgentRunBox href={isLoggedIn ? "/dashboard" : "/register"} />
            <p className="mt-4 text-center text-[12.5px] text-[#a1a1aa] sm:text-[13px] [html.light_&]:text-[#52525b]">
              {SUGGESTIONS.join(" · ")}
            </p>
          </div>
        </motion.div>

        <p className="mt-5 text-center text-[12.5px] text-zinc-500">
          7 days free on Starter, then ₹199 a month. Card needed, cancel anytime. Automatic applying works on Internshala.
        </p>
      </div>
    </section>
  );
}

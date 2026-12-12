"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowUp, Check, Loader2 } from "lucide-react";

/**
 * A compact, looping demo of one Applivo run inside the glass prompt box:
 * the request is typed and "sent", then a single status line steps through
 * the run (with a small progress bar) until it stops for review.
 * The box keeps one fixed height the whole time.
 */

const PROMPT = "Apply to my best matches today";

const BOARDS = [
  { src: "/logos/internshala-icon.png", alt: "Internshala", raster: true },
  { src: "/logos/linkedin.svg", alt: "LinkedIn" },
  { src: "/logos/indeed.svg", alt: "Indeed" },
  { src: "/logos/wellfound.svg", alt: "Wellfound" },
];

const STEPS = [
  { label: "Scanning job boards", meta: "403 found" },
  { label: "Scoring against your resume", meta: "12 good matches" },
  { label: "Drafting screening answers", meta: "from your profile" },
  { label: "Filling forms in your Chrome", meta: "3 of 3" },
];

type Phase = "typing" | "sent" | "running" | "review";

export function AgentRunBox({ href }: { href: string }) {
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<Phase>("typing");
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(PROMPT); setPhase("review"); setStep(STEPS.length);
      return;
    }
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));

    const cycle = () => {
      setPhase("typing"); setStep(0); setTyped("");
      let t = 600;
      for (let i = 1; i <= PROMPT.length; i++) {
        t += 42 + (i % 5 === 0 ? 40 : 0);
        at(t, () => setTyped(PROMPT.slice(0, i)));
      }
      t += 450; at(t, () => setPhase("sent"));
      t += 350; at(t, () => setPhase("running"));
      STEPS.forEach((_, i) => { t += 1150; at(t, () => setStep(i + 1)); });
      at(t, () => setPhase("review"));
      t += 3400; at(t, cycle);
    };
    cycle();
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  const current = STEPS[Math.min(step, STEPS.length - 1)];

  return (
    <div className="rounded-[16px] border border-[#ffffff]/[0.09] bg-[linear-gradient(135deg,rgba(52,53,58,0.72),rgba(20,20,23,0.72))] p-4 text-left shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] backdrop-blur-xl sm:p-5 [html.light_&]:border-[#0f0f11]/[0.08] [html.light_&]:bg-[linear-gradient(135deg,rgba(255,255,255,0.82),rgba(244,244,245,0.72))] [html.light_&]:shadow-[0_30px_80px_-24px_rgba(15,15,17,0.22)]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-[14px] sm:text-[15px]">
          <span className="text-[#a1a1aa] [html.light_&]:text-[#71717a]">Ask</span> <span className="text-[#f4f4f5] [html.light_&]:text-[#18181b]">Applivo</span>
        </p>
        <div className="flex items-center -space-x-1.5" aria-label="Works with your job boards">
          {BOARDS.map((b) => (
            <span
              key={b.alt}
              title={b.alt}
              className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[#ffffff]/[0.1] bg-[#2a2a2e] [html.light_&]:border-[#0f0f11]/[0.1] [html.light_&]:bg-[#ffffff]"
            >
              <Image src={b.src} alt={b.alt} width={12} height={12} className={`h-3 w-3 object-contain ${"raster" in b ? "opacity-80 grayscale" : "opacity-75 brightness-0 invert [html.light_&]:invert-0 [html.light_&]:opacity-70"}`} />
            </span>
          ))}
        </div>
      </div>

      {/* Request */}
      <p className="mt-3 h-[22px] truncate text-[14px] leading-[22px] text-[#d4d4d8] sm:text-[15px] [html.light_&]:text-[#27272a]">
        {typed}
        {phase === "typing" && (
          <span className="ml-[1px] inline-block h-[1.05em] w-[2px] translate-y-[3px] animate-pulse bg-[#d4d4d8] [html.light_&]:bg-[#27272a]" />
        )}
      </p>

      {/* Single status line */}
      <div className="mt-2 h-[20px] overflow-hidden text-[12.5px] sm:text-[13px]">
        <AnimatePresence mode="wait" initial={false}>
          {phase === "running" && (
            <motion.div
              key={`s${step}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="flex items-center gap-2 text-[#a1a1aa] [html.light_&]:text-[#52525b]"
            >
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" strokeWidth={2} />
              <span className="truncate">{current.label}</span>
              <span className="ml-auto hidden shrink-0 font-mono text-[11px] text-[#71717a] sm:inline">{current.meta}</span>
            </motion.div>
          )}
          {phase === "review" && (
            <motion.div
              key="review"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-center gap-2 text-[#e4e4e7] [html.light_&]:text-[#18181b]"
            >
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
              <span className="truncate">3 applications filled · review or auto-submit</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center gap-3">
        <span className="inline-flex shrink-0 items-center gap-2 rounded-[8px] bg-[#ffffff]/[0.06] px-2.5 py-1.5 text-[11.5px] text-[#a1a1aa] [html.light_&]:bg-[#0f0f11]/[0.05] [html.light_&]:text-[#52525b]">
          Review or Auto-Submit
          <span className="relative inline-flex h-3.5 w-6 items-center rounded-full bg-[#d4d4d8] [html.light_&]:bg-[#18181b]">
            <span className="absolute right-[2px] h-2.5 w-2.5 rounded-full bg-[#18181b] [html.light_&]:bg-[#ffffff]" />
          </span>
        </span>

        <span className="flex-1" />

        <Link
          href={href}
          aria-label="Get started"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#f4f4f5] text-[#0a0a0a] transition-colors hover:bg-[#ffffff] [html.light_&]:bg-[#18181b] [html.light_&]:text-[#ffffff] [html.light_&]:hover:bg-[#27272a]"
        >
          <motion.span
            animate={phase === "sent" ? { y: [0, -10, 0], opacity: [1, 0, 1] } : { y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <ArrowUp className="h-4 w-4" strokeWidth={2} />
          </motion.span>
        </Link>
      </div>
    </div>
  );
}

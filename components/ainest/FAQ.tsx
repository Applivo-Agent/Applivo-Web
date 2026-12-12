"use client";

import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: "How fast does Applivo prepare applications?",
    answer:
      "In our benchmark on a 9-question application form, Applivo drafted all screening answers in 3.6 seconds (median of 10 runs). Typing the same words by hand takes about 2 minutes 10 seconds at an average speed, which is where our 25x comes from. Total form submission time still includes page loading and any review step you choose to keep.",
  },
  {
    question: "Can Internshala close my account for using this?",
    answer:
      "Any third-party automation carries platform policy risk. Internshala sets its own rules and can restrict accounts at its discretion. Applivo runs inside your own signed-in Chrome session with conservative pacing, and supports Review mode so you can inspect applications before submitting.",
  },
  {
    question: "Does it make things up about me?",
    answer:
      "No. Screening answers are grounded in your uploaded resume, education, projects, and profile. If a role requires a skill not present in your profile, Applivo will not fabricate fake work history—always double-check outputs before sending.",
  },
  {
    question: "Will this get me an interview or a job?",
    answer:
      "No platform can guarantee interviews or job offers. Applivo removes repetitive manual form filling, scores your resume compatibility objectively, and helps you focus on roles where you are a strong fit.",
  },
  {
    question: "Who is Applivo for, and what do I need to start?",
    answer:
      "College students, fresh graduates, and early-career professionals with 1–3 years of experience. You need an Applivo account, a PDF or DOCX resume, and—for Chrome form filling on Internshala—Google Chrome, the Applivo Companion extension, and an active paid subscription.",
  },
  {
    question: "Which job platforms does it support?",
    answer:
      "Full Chrome Companion automation (discovery, matching, form filling, Review mode, and Authorised auto-submit) runs on Internshala. On Pro and Premium plans, additional boards including LinkedIn, Indeed, Naukri, and Wellfound support assisted preparation and tracking.",
  },
  {
    question: "Does it submit automatically or wait for review?",
    answer:
      "Both modes are supported. In Review mode, Chrome Companion fills the form and holds it for your approval. In Authorised auto-submit mode, you explicitly authorise the run and eligible forms submit automatically—halting whenever a CAPTCHA, login prompt, unsupported field, or missing required detail appears.",
  },
  {
    question: "What happens to my resume and personal details?",
    answer:
      "Your resume is parsed into a structured profile to calculate compatibility scores and draft answers. AI inference runs with OpenRouter data-collection disabled. Read our Privacy Policy and Extension Permissions guide for full details.",
  },
  {
    question: "How do the 7-day free trial and Chrome Companion access work?",
    answer:
      "Starter starts with a 7-day web trial so you can set up your profile, parse resumes, match jobs, and explore Lumi before billing (₹199/month) begins on day 7. Live Chrome Companion automation runs activate on an active paid plan (or immediately when upgrading), and you can cancel autopay anytime from Subscription before day 7.",
  },
  {
    question: "What if something goes wrong or I need help?",
    answer:
      "Open the Docs for step-by-step setup and troubleshooting guides, or send a message from the Contact page with the page URL and what happened.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="faq"
      className="relative z-10 w-full py-14 sm:py-16 md:py-20 px-4 sm:px-6 md:px-8 bg-[var(--sx-bg-090909)] overflow-hidden border-t border-white/[0.04]"
      aria-label="Frequently Asked Questions"
    >
      {/* ─── Centered Header ─── */}
      <div className="max-w-2xl mx-auto text-center mb-8 sm:mb-10">
        <span className="text-[10px] sm:text-[11px] font-medium text-[var(--sx-tx-71717a)] uppercase tracking-[0.15em] block mb-2.5">
          FAQ
        </span>
        <h2 className="text-[26px] sm:text-[30px] md:text-[32px] font-semibold tracking-tight mb-2.5 leading-[1.2]">
          <span className="text-white">Before you sign up,</span> <span className="text-[#77777d] [html.light_&]:text-[#a1a1aa]">what to know.</span>
        </h2>
        <p className="text-[13px] sm:text-[13.5px] text-[var(--sx-tx-a1a1aa)] leading-[1.6] max-w-md mx-auto">
          What it works with, what it needs, and what stays in your control.
        </p>
      </div>

      {/* ─── Vertically Stacked Accordion (Moderately Wide, Max Width 800px) ─── */}
      <div className="w-full max-w-[680px] mx-auto flex flex-col gap-2">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          const questionId = `faq-q-${idx}`;
          const answerId = `faq-a-${idx}`;

          return (
            <div
              key={idx}
              className="rounded-[10px] border border-[var(--sx-bd-262626)] bg-[var(--sx-bg-141414)] hover:border-[var(--sx-bd-333333)] transition-colors duration-150 overflow-hidden"
            >
              <button
                type="button"
                id={questionId}
                aria-expanded={isOpen}
                aria-controls={answerId}
                onClick={() => toggle(idx)}
                className="w-full min-h-[48px] flex items-center justify-between text-left px-4 py-3 gap-4 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/20"
              >
                <span className="text-[14px] font-medium text-[var(--sx-tx-f5f5f5)] leading-[1.5]">
                  {item.question}
                </span>
                <span className="shrink-0 flex items-center justify-center text-[var(--sx-tx-71717a)] ml-2">
                  {isOpen ? (
                    <Minus className="w-4 h-4 text-[var(--sx-tx-a1a1aa)]" aria-hidden="true" />
                  ) : (
                    <Plus className="w-4 h-4 text-[var(--sx-tx-71717a)]" aria-hidden="true" />
                  )}
                </span>
              </button>

              <div
                id={answerId}
                role="region"
                aria-labelledby={questionId}
                className={cn(
                  "grid transition-all duration-200 ease-out",
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                )}
              >
                <div className="overflow-hidden">
                  <div className="px-4 pb-4 pt-0.5 text-[13px] text-[var(--sx-tx-a1a1aa)] leading-[1.6] font-normal">
                    {item.answer}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { FadeUp } from "./BlogMotion";
import type { BlogCtaLink } from "@/lib/blog-data";

const CHIPS = ["Find internships", "Tailor my resume", "Draft screening answers", "Track applications"];

/** Framer-style closing CTA: a big heading and a prompt box that leads to sign-up or contextual docs. */
export function BlogCta({ contextualLink }: { contextualLink?: BlogCtaLink }) {
  return (
    <section className="px-4 py-20 sm:px-6 sm:py-24 md:px-8">
      <FadeUp className="mx-auto flex max-w-[640px] flex-col items-center text-center">
        <h2 className="text-[24px] font-semibold tracking-[-0.035em] sm:text-[30px]">
          <span className="text-white">Your next application</span> <span className="text-[#77777d] [html.light_&]:text-[#a1a1aa]">starts here</span>
        </h2>
        <Link
          href="/register"
          className="group mt-8 block w-full rounded-[14px] border border-white/[0.09] bg-white/[0.03] p-3.5 text-left transition-colors hover:border-white/[0.16]"
        >
          <div className="h-[72px] text-[13px] text-zinc-500">Apply to my best matches this week...</div>
          <div className="flex items-center justify-between border-t border-white/[0.07] pt-3">
            <span className="text-[12.5px] text-zinc-500">Applivo agent</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-white/[0.1] text-white transition-colors group-hover:bg-[#ffffff] group-hover:text-[#0a0a0a] [html.light_&]:group-hover:bg-[#0f0f11] [html.light_&]:group-hover:text-[#ffffff]">
              <ArrowUp className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {CHIPS.map((c) => (
            <Link
              key={c}
              href="/register"
              className="rounded-[7px] border border-white/[0.08] px-2.5 py-1 text-[12px] text-zinc-400 transition-colors hover:text-white"
            >
              {c}
            </Link>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-5 text-[12.5px]">
          {contextualLink && (
            <Link href={contextualLink.href} className="text-zinc-200 transition-colors hover:text-white">
              {contextualLink.label} →
            </Link>
          )}
          <Link href="/#workflow" className="text-zinc-400 transition-colors hover:text-white">
            See how it works →
          </Link>
        </div>
      </FadeUp>
    </section>
  );
}

"use client";

import React from "react";
import { TrendingUp, CheckCircle2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PromotionalCardsProps {
  onSelectPopular?: () => void;
  onSelectAts?: () => void;
}

export function PromotionalCards({
  onSelectPopular,
  onSelectAts,
}: PromotionalCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
      {/* ── Card 1: Most Popular Templates ── */}
      <div
        onClick={onSelectPopular}
        className={cn(
          "group relative flex items-center justify-between p-5 sm:p-6 rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden",
          "bg-[var(--app-card)] border-[var(--app-border)] hover:border-[var(--app-border-strong)] hover:shadow-xs"
        )}
      >
        <div className="space-y-2 max-w-[65%] z-10">
          <div className="flex items-center gap-1.5 text-neutral-800 dark:text-neutral-200 font-semibold text-[11px]">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Top Performing</span>
          </div>

          <h3 className="text-[16px] font-bold text-[var(--app-text)] tracking-tight">
            Most Popular Templates
          </h3>

          <p className="text-[12px] text-[var(--app-text-dim)] leading-relaxed">
            Frequently used templates with proven results across top tech, product, and engineering roles.
          </p>

          <div className="pt-2">
            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--app-text)] group-hover:text-neutral-900 dark:group-hover:text-white transition-colors">
              <span>View popular templates</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </div>

        {/* Right Artwork: Stylized Resume Sheet */}
        <div className="w-28 h-36 bg-[#ffffff] dark:bg-[#222222] rounded-xl shadow-xs border border-[#e5e5e5] dark:border-white/10 rotate-6 p-2.5 overflow-hidden select-none shrink-0 transition-transform group-hover:rotate-3 group-hover:scale-105">
          <div className="h-1.5 w-12 bg-neutral-800 dark:bg-neutral-200 rounded-xs mb-2" />
          <div className="space-y-1">
            <div className="h-1 w-full bg-[#f0f0f0] dark:bg-[#333333] rounded-xs" />
            <div className="h-1 w-4/5 bg-[#f0f0f0] dark:bg-[#333333] rounded-xs" />
            <div className="h-1 w-5/6 bg-[#f0f0f0] dark:bg-[#333333] rounded-xs" />
            <div className="h-1 w-2/3 bg-[#f0f0f0] dark:bg-[#333333] rounded-xs" />
          </div>
          <div className="mt-3 space-y-1">
            <div className="h-1 w-full bg-[#f0f0f0] dark:bg-[#333333] rounded-xs" />
            <div className="h-1 w-3/4 bg-[#f0f0f0] dark:bg-[#333333] rounded-xs" />
          </div>
        </div>
      </div>

      {/* ── Card 2: Designed to Pass ATS ── */}
      <div
        onClick={onSelectAts}
        className={cn(
          "group relative flex items-center justify-between p-5 sm:p-6 rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden",
          "bg-[var(--app-card)] border-[var(--app-border)] hover:border-[var(--app-border-strong)] hover:shadow-xs"
        )}
      >
        <div className="space-y-2 max-w-[65%] z-10">
          <div className="flex items-center gap-1.5 text-neutral-800 dark:text-neutral-200 font-semibold text-[11px]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>ATS Optimized</span>
          </div>

          <h3 className="text-[16px] font-bold text-[var(--app-text)] tracking-tight">
            Designed to Pass ATS
          </h3>

          <p className="text-[12px] text-[var(--app-text-dim)] leading-relaxed">
            Clean, structured templates with standard headings and machine-readable layouts optimized for scanners.
          </p>

          <div className="pt-2">
            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--app-text)] group-hover:text-neutral-900 dark:group-hover:text-white transition-colors">
              <span>Explore ATS templates</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </div>

        {/* Right Artwork: Stylized Resume Sheet */}
        <div className="w-28 h-36 bg-[#ffffff] dark:bg-[#222222] rounded-xl shadow-xs border border-[#e5e5e5] dark:border-white/10 -rotate-6 p-2.5 overflow-hidden select-none shrink-0 transition-transform group-hover:-rotate-3 group-hover:scale-105">
          <div className="h-1.5 w-14 bg-neutral-800 dark:bg-neutral-200 rounded-xs mb-2" />
          <div className="space-y-1">
            <div className="h-1 w-full bg-[#f0f0f0] dark:bg-[#333333] rounded-xs" />
            <div className="h-1 w-4/5 bg-[#f0f0f0] dark:bg-[#333333] rounded-xs" />
            <div className="h-1 w-3/4 bg-[#f0f0f0] dark:bg-[#333333] rounded-xs" />
            <div className="h-1 w-5/6 bg-[#f0f0f0] dark:bg-[#333333] rounded-xs" />
          </div>
          <div className="mt-3 space-y-1">
            <div className="h-1 w-full bg-[#f0f0f0] dark:bg-[#333333] rounded-xs" />
            <div className="h-1 w-2/3 bg-[#f0f0f0] dark:bg-[#333333] rounded-xs" />
          </div>
        </div>
      </div>
    </div>
  );
}

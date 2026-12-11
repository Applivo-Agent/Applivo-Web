"use client";

import React from "react";
import { Search, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface HeroBannerProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedRole: string;
  onRoleChange: (val: string) => void;
  selectedStyle: string;
  onStyleChange: (val: string) => void;
}

export function HeroBanner({
  searchQuery,
  onSearchChange,
  selectedRole,
  onRoleChange,
  selectedStyle,
  onStyleChange,
}: HeroBannerProps) {
  return (
    <div className="relative w-full rounded-2xl overflow-hidden py-7 px-4 sm:px-10 border shadow-xs bg-gradient-to-r from-[#f5f5f5] via-[#fafafa] to-[#f5f5f5] border-[#e5e5e5] dark:from-[#171717] dark:via-[#1e1e1e] dark:to-[#171717] dark:border-[#2e2e2e]">
      {/* ── Left Floating Documents (Two overlapping sheets matching reference) ── */}
      <div className="hidden md:block absolute -left-8 -bottom-6 pointer-events-none select-none">
        {/* Back Sheet */}
        <div className="absolute left-1 bottom-1 w-36 h-48 bg-[#ffffff] dark:bg-[#222222] rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-[#e5e5e5] dark:border-[#2e2e2e] -rotate-[16deg] p-3.5 overflow-hidden opacity-75">
          <div className="space-y-1.5 pt-4">
            <div className="h-1.5 w-14 bg-[#d4d4d4] dark:bg-[#383838] rounded-full" />
            <div className="h-1 w-full bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
            <div className="h-1 w-5/6 bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="h-1 w-full bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
            <div className="h-1 w-4/5 bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
          </div>
        </div>
        {/* Front Sheet */}
        <div className="relative w-36 h-48 bg-[#ffffff] dark:bg-[#262626] rounded-xl shadow-[0_6px_20px_rgba(0,0,0,0.07)] border border-[#e5e5e5] dark:border-[#2e2e2e] -rotate-[7deg] p-3.5 overflow-hidden opacity-95">
          <div className="text-[8px] font-bold text-[#737373] dark:text-[#a3a3a3] pb-1.5">
            Resume
          </div>
          <div className="space-y-1.5">
            <div className="h-1.5 w-16 bg-[#d4d4d4] dark:bg-[#383838] rounded-full" />
            <div className="h-1 w-full bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
            <div className="h-1 w-5/6 bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="h-1 w-full bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
            <div className="h-1 w-4/5 bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
            <div className="h-1 w-3/4 bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="h-1 w-full bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
            <div className="h-1 w-2/3 bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
          </div>
        </div>
      </div>

      {/* ── Right Floating Documents (Two overlapping sheets matching reference) ── */}
      <div className="hidden md:block absolute -right-8 -bottom-6 pointer-events-none select-none">
        {/* Back Sheet */}
        <div className="absolute right-1 bottom-1 w-36 h-48 bg-[#ffffff] dark:bg-[#222222] rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-[#e5e5e5] dark:border-[#2e2e2e] rotate-[16deg] p-3.5 overflow-hidden opacity-75">
          <div className="space-y-1.5 pt-4">
            <div className="h-1.5 w-14 bg-[#d4d4d4] dark:bg-[#383838] rounded-full" />
            <div className="h-1 w-full bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
            <div className="h-1 w-5/6 bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="h-1 w-full bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
            <div className="h-1 w-4/5 bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
          </div>
        </div>
        {/* Front Sheet */}
        <div className="relative w-36 h-48 bg-[#ffffff] dark:bg-[#262626] rounded-xl shadow-[0_6px_20px_rgba(0,0,0,0.07)] border border-[#e5e5e5] dark:border-[#2e2e2e] rotate-[7deg] p-3.5 overflow-hidden opacity-95">
          <div className="text-[8px] font-bold text-[#737373] dark:text-[#a3a3a3] pb-1.5">
            Resume
          </div>
          <div className="space-y-1.5">
            <div className="h-1.5 w-16 bg-[#d4d4d4] dark:bg-[#383838] rounded-full" />
            <div className="h-1 w-full bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
            <div className="h-1 w-4/5 bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="h-1 w-full bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
            <div className="h-1 w-5/6 bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
            <div className="h-1 w-2/3 bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="h-1 w-full bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
            <div className="h-1 w-3/4 bg-[#e5e5e5] dark:bg-[#2c2c2c] rounded-full" />
          </div>
        </div>
      </div>

      {/* ── Centered Content ── */}
      <div className="relative z-10 max-w-2xl mx-auto text-center space-y-1.5">
        {/* Title without emoji */}
        <h2 className="text-[20px] sm:text-[22px] font-bold text-[#171717] dark:text-[#f5f5f5] tracking-tight">
          Welcome to the Template Library!
        </h2>
        <p className="text-[12.5px] sm:text-[13px] text-[#737373] dark:text-[#a3a3a3] max-w-xl mx-auto leading-relaxed">
          Browse professionally designed resume templates. Customize them easily, or let AI help you create one that fits your goals.
        </p>

        {/* ── Search Capsule (Forma Squircle Button & Pill Layout) ── */}
        <div className="pt-2">
          <div className="flex items-center bg-[#ffffff] dark:bg-[#222222] border border-[#e5e5e5] dark:border-[#333333] rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-1.5 pl-4 transition-all focus-within:ring-2 focus-within:ring-neutral-400 dark:focus-within:ring-neutral-600">
            {/* Role Select */}
            <div className="relative flex items-center shrink-0">
              <select
                value={selectedRole}
                onChange={(e) => onRoleChange(e.target.value)}
                className="text-[13px] bg-transparent text-[#525252] dark:text-[#e5e5e5] border-none outline-none font-medium cursor-pointer pr-5 appearance-none"
              >
                <option value="" className="bg-[var(--app-card)] text-[var(--app-text)]">
                  Role
                </option>
                <option value="software" className="bg-[var(--app-card)] text-[var(--app-text)]">
                  Software
                </option>
                <option value="product" className="bg-[var(--app-card)] text-[var(--app-text)]">
                  Product
                </option>
                <option value="marketing" className="bg-[var(--app-card)] text-[var(--app-text)]">
                  Marketing
                </option>
                <option value="finance" className="bg-[var(--app-card)] text-[var(--app-text)]">
                  Finance
                </option>
                <option value="executive" className="bg-[var(--app-card)] text-[var(--app-text)]">
                  Executive
                </option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#737373] dark:text-[#888888] pointer-events-none absolute right-0.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Vertical Divider */}
            <div className="h-5 w-px bg-[#e5e5e5] dark:bg-[#333333] mx-3 shrink-0" />

            {/* Style Select */}
            <div className="relative flex items-center shrink-0">
              <select
                value={selectedStyle}
                onChange={(e) => onStyleChange(e.target.value)}
                className="text-[13px] bg-transparent text-[#525252] dark:text-[#e5e5e5] border-none outline-none font-medium cursor-pointer pr-5 appearance-none"
              >
                <option value="" className="bg-[var(--app-card)] text-[var(--app-text)]">
                  Style
                </option>
                <option value="modern" className="bg-[var(--app-card)] text-[var(--app-text)]">
                  Modern
                </option>
                <option value="professional" className="bg-[var(--app-card)] text-[var(--app-text)]">
                  Professional
                </option>
                <option value="academic" className="bg-[var(--app-card)] text-[var(--app-text)]">
                  Academic
                </option>
                <option value="minimal" className="bg-[var(--app-card)] text-[var(--app-text)]">
                  Minimal
                </option>
                <option value="editorial" className="bg-[var(--app-card)] text-[var(--app-text)]">
                  Editorial
                </option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#737373] dark:text-[#888888] pointer-events-none absolute right-0.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Vertical Divider */}
            <div className="h-5 w-px bg-[#e5e5e5] dark:bg-[#333333] mx-3 shrink-0" />

            {/* Search Input */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by role, industry, or style"
              className="flex-1 bg-transparent text-[13px] text-[#171717] dark:text-[#f5f5f5] placeholder:text-[#737373] dark:placeholder:text-[#888888] border-none outline-none min-w-0"
            />

            {/* Search Action Button (Black in Light, White in Dark according to theme) */}
            <button
              type="button"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#171717] hover:bg-[#000000] text-[#ffffff] dark:bg-[#f5f5f5] dark:hover:bg-[#ffffff] dark:text-[#171717] flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-xs ml-2"
              aria-label="Search templates"
            >
              <Search className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

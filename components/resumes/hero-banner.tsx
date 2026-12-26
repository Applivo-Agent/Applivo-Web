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
    <div className="relative w-full rounded-xl overflow-hidden py-7 px-4 sm:px-10 border border-[var(--app-border)] bg-[var(--app-card)]">
      {/* ── Left Floating Documents (Two overlapping sheets matching reference) ── */}
      <div className="hidden md:block absolute -left-8 -bottom-6 pointer-events-none select-none">
        {/* Back Sheet */}
        <div className="absolute left-1 bottom-1 w-36 h-48 bg-[#ffffff] dark:bg-[var(--app-inset)] rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-[#e5e5e5] dark:border-[#2e2e2e] -rotate-[16deg] p-3.5 overflow-hidden opacity-75">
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
        <div className="relative w-36 h-48 bg-[#ffffff] dark:bg-[var(--app-nested)] rounded-xl shadow-[0_6px_20px_rgba(0,0,0,0.07)] border border-[#e5e5e5] dark:border-[#2e2e2e] -rotate-[7deg] p-3.5 overflow-hidden opacity-95">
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
        <div className="absolute right-1 bottom-1 w-36 h-48 bg-[#ffffff] dark:bg-[var(--app-inset)] rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-[#e5e5e5] dark:border-[#2e2e2e] rotate-[16deg] p-3.5 overflow-hidden opacity-75">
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
        <div className="relative w-36 h-48 bg-[#ffffff] dark:bg-[var(--app-nested)] rounded-xl shadow-[0_6px_20px_rgba(0,0,0,0.07)] border border-[#e5e5e5] dark:border-[#2e2e2e] rotate-[7deg] p-3.5 overflow-hidden opacity-95">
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
        <h2 className="text-[20px] font-semibold text-[var(--app-text)] tracking-tight">
          Welcome to the Resume Library!
        </h2>
        <p className="text-[13px] text-[var(--app-text-dim)] max-w-xl mx-auto leading-relaxed">
          Browse professionally designed resume templates. Customize them easily, or let AI help you create one that fits your goals.
        </p>

        {/* ── Search Capsule (Forma Squircle Button & Pill Layout) ── */}
        <div className="pt-2">
          <div className="flex items-center bg-[var(--app-inset)] border border-[var(--app-border-strong)] rounded-xl p-1.5 pl-4 transition-colors focus-within:border-[var(--app-text-dim)]">
            {/* Role Select */}
            <div className="relative flex items-center shrink-0">
              <select
                value={selectedRole}
                onChange={(e) => onRoleChange(e.target.value)}
                className="text-[13px] bg-transparent text-[var(--app-text)] border-none outline-none font-medium cursor-pointer pr-5 appearance-none"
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
              <ChevronDown className="w-3.5 h-3.5 text-[var(--app-label)] pointer-events-none absolute right-0.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Vertical Divider */}
            <div className="h-5 w-px bg-[var(--app-border-strong)] mx-3 shrink-0" />

            {/* Style Select */}
            <div className="relative flex items-center shrink-0">
              <select
                value={selectedStyle}
                onChange={(e) => onStyleChange(e.target.value)}
                className="text-[13px] bg-transparent text-[var(--app-text)] border-none outline-none font-medium cursor-pointer pr-5 appearance-none"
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
              <ChevronDown className="w-3.5 h-3.5 text-[var(--app-label)] pointer-events-none absolute right-0.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Vertical Divider */}
            <div className="h-5 w-px bg-[var(--app-border-strong)] mx-3 shrink-0" />

            {/* Search Input */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by role, industry, or style"
              className="flex-1 bg-transparent text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] border-none outline-none min-w-0"
            />

            {/* Search Action Button (Black in Light, White in Dark according to theme) */}
            <button
              type="button"
              className="w-8 h-8 rounded-lg bg-[var(--app-text)] text-[var(--app-bg)] hover:opacity-90 flex items-center justify-center transition-opacity cursor-pointer shrink-0 ml-2"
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

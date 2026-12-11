"use client";

import React from "react";
import { Search, MapPin, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface JobSearchBarProps {
  searchInput: string;
  onSearchChange: (val: string) => void;
  locationInput: string;
  onLocationChange: (val: string) => void;
  onSubmit: () => void;
  className?: string;
}

export function JobSearchBar({
  searchInput,
  onSearchChange,
  locationInput,
  onLocationChange,
  onSubmit,
  className,
}: JobSearchBarProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      onSubmit();
    }
  };

  return (
    <div
      className={cn(
        "flex items-center h-12 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] shadow-2xs overflow-hidden transition-all focus-within:ring-1 focus-within:ring-[var(--app-border-strong)]",
        className
      )}
    >
      {/* ── 1. Job title / skills / company ── */}
      <div className="relative flex-1 flex items-center h-full px-3.5 min-w-0">
        <Search className="w-4 h-4 text-[var(--app-label)] shrink-0 mr-2.5 pointer-events-none" />
        <input
          type="text"
          aria-label="Job title, skills, or company"
          placeholder="Job title, skills, or company..."
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none"
        />
        {searchInput && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="p-1 text-[var(--app-label)] hover:text-[var(--app-text)] transition-colors cursor-pointer"
            aria-label="Clear job search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Vertical Divider */}
      <div className="hidden sm:block w-px h-6 bg-[var(--app-border)] shrink-0" />

      {/* ── 2. Location ── */}
      <div className="hidden sm:flex relative flex-1 items-center h-full px-3.5 min-w-0">
        <MapPin className="w-4 h-4 text-[var(--app-label)] shrink-0 mr-2.5 pointer-events-none" />
        <input
          type="text"
          aria-label="Location"
          placeholder="City, state, or remote..."
          value={locationInput}
          onChange={(e) => onLocationChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none"
        />
        {locationInput && (
          <button
            type="button"
            onClick={() => onLocationChange("")}
            className="p-1 text-[var(--app-label)] hover:text-[var(--app-text)] transition-colors cursor-pointer"
            aria-label="Clear location"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* ── 3. Search Action Button ── */}
      <div className="p-1.5 shrink-0 pr-2">
        <button
          type="button"
          onClick={onSubmit}
          className="h-9 px-4 rounded-lg bg-[var(--app-text)] text-[var(--app-bg)] text-[12.5px] font-semibold hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Search className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Search</span>
        </button>
      </div>
    </div>
  );
}


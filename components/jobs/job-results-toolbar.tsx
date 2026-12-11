"use client";

import React from "react";
import {
  Bookmark,
  ArrowUpDown,
  SlidersHorizontal,
  RefreshCw,
  Download,
  Loader2,
  Telescope,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface JobResultsToolbarProps {
  totalResults: number;
  viewSavedOnly: boolean;
  savedCount: number;
  onToggleSavedOnly: () => void;
  sortBy: string;
  onSortChange: (val: string) => void;
  activeFilterCount: number;
  onOpenMobileFilters: () => void;
  onRefresh: () => void;
  isRefetching: boolean;
  onExport: () => void;
  isExporting: boolean;
  onDiscover: () => void;
  isScraping: boolean;
  searchKeyword?: string;
  sources?: { value: string; label: string }[];
  source?: string;
  onSourceChange?: (val: string) => void;
  className?: string;
}

const SORTS = [
  { value: "match_score", label: "Best Match" },
  { value: "posted_at", label: "Newest Posted" },
  { value: "priority_score", label: "Priority" },
  { value: "created_at", label: "Recently Discovered" },
];

export function JobResultsToolbar({
  totalResults,
  viewSavedOnly,
  savedCount,
  onToggleSavedOnly,
  sortBy,
  onSortChange,
  activeFilterCount,
  onOpenMobileFilters,
  onRefresh,
  isRefetching,
  onExport,
  isExporting,
  onDiscover,
  isScraping,
  searchKeyword,
  sources,
  source,
  onSourceChange,
  className,
}: JobResultsToolbarProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 select-none",
        className
      )}
    >
      {/* ── Left: Result Count + Mobile Filters Trigger ── */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-[14px] font-semibold text-[var(--app-text)] truncate">
          {viewSavedOnly
            ? `Saved Jobs (${totalResults})`
            : searchKeyword
            ? `Results for “${searchKeyword}” (${totalResults})`
            : `All Opportunities (${totalResults.toLocaleString()})`}
        </span>

        {/* Mobile Filters Trigger (visible on tablet / mobile) */}
        <button
          type="button"
          onClick={onOpenMobileFilters}
          className="lg:hidden h-7 px-2 rounded-md border border-[var(--app-border)] bg-[var(--app-card)] text-[11.5px] font-medium text-[var(--app-text)] inline-flex items-center gap-1 cursor-pointer shrink-0"
        >
          <SlidersHorizontal className="w-3 h-3" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="rounded bg-[var(--app-nested)] px-1 text-[10px] font-semibold">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* ── Right: Saved Toggle + Source + Sort + Secondary Utility Actions ── */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Saved Jobs Filter Pill */}
        <button
          type="button"
          onClick={onToggleSavedOnly}
          aria-pressed={viewSavedOnly}
          className={cn(
            "h-8 px-3 rounded-lg text-[12px] font-medium shrink-0 transition-all border inline-flex items-center gap-1 cursor-pointer",
            viewSavedOnly
              ? "bg-[var(--app-text)] text-[var(--app-bg)] border-[var(--app-text)] font-semibold shadow-2xs"
              : "bg-transparent text-[var(--app-text-dim)] border-[var(--app-border)] hover:bg-[var(--app-hover)] hover:text-[var(--app-text)]"
          )}
        >
          <Bookmark className={cn("w-3 h-3", viewSavedOnly && "fill-current")} />
          <span>Saved</span>
          {savedCount > 0 && (
            <span className="tabular-nums font-semibold">({savedCount})</span>
          )}
        </button>

        {/* Source Dropdown (one control instead of a row of chips) */}
        {sources && onSourceChange && (
          <div className="relative">
            <select
              aria-label="Filter by source"
              value={source ?? ""}
              onChange={(e) => onSourceChange(e.target.value)}
              className="h-8 pl-3 pr-7 bg-[var(--app-card)] border border-[var(--app-border)] rounded-lg text-[12px] text-[var(--app-text)] focus:outline-none cursor-pointer appearance-none shadow-2xs"
            >
              {sources.map((s) => (
                <option key={s.value || "all"} value={s.value} className="bg-[var(--app-card)] text-[var(--app-text)]">
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-[var(--app-label)] pointer-events-none" />
          </div>
        )}

        {/* Sort Dropdown */}
        <div className="relative">
          <select
            aria-label="Sort jobs"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="h-8 pl-3 pr-7 bg-[var(--app-card)] border border-[var(--app-border)] rounded-lg text-[12px] text-[var(--app-text)] focus:outline-none cursor-pointer appearance-none shadow-2xs"
          >
            {SORTS.map((s) => (
              <option
                key={s.value}
                value={s.value}
                className="bg-[var(--app-card)] text-[var(--app-text)]"
              >
                {s.label}
              </option>
            ))}
          </select>
          <ArrowUpDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 text-[var(--app-label)] pointer-events-none" />
        </div>

        {/* Subtle Vertical Divider */}
        <div className="w-px h-4 bg-[var(--app-border)] shrink-0 hidden sm:block" />

        {/* Secondary Utilities (Compact & non-intrusive) */}
        <div className="hidden sm:flex items-center gap-2">
          {/* Discover Jobs Trigger */}
          <button
            type="button"
            onClick={onDiscover}
            disabled={isScraping}
            className="h-8 px-3 rounded-lg border border-[var(--app-border)] bg-transparent text-[var(--app-text-dim)] hover:text-[var(--app-text)] hover:bg-[var(--app-hover)] transition-colors inline-flex items-center gap-1.5 text-[12px] font-medium disabled:opacity-50 cursor-pointer"
            title="Discover latest jobs from supported platforms"
          >
            <Telescope className={cn("w-3.5 h-3.5", isScraping && "animate-pulse")} />
            <span>Discover</span>
          </button>

          {/* Export CSV */}
          <button
            type="button"
            onClick={onExport}
            disabled={isExporting}
            className="h-8 w-8 rounded-lg border border-[var(--app-border)] bg-transparent text-[var(--app-text-dim)] hover:text-[var(--app-text)] hover:bg-[var(--app-hover)] transition-colors inline-flex items-center justify-center disabled:opacity-50 cursor-pointer"
            title="Export matching jobs to CSV"
          >
            {isExporting ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Download className="w-3 h-3" />
            )}
          </button>

          {/* Refresh Feed */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefetching}
            className="h-8 w-8 rounded-lg border border-[var(--app-border)] bg-transparent text-[var(--app-text-dim)] hover:text-[var(--app-text)] hover:bg-[var(--app-hover)] transition-colors inline-flex items-center justify-center disabled:opacity-50 cursor-pointer"
            title="Refresh job feed"
          >
            <RefreshCw className={cn("w-3 h-3", isRefetching && "animate-spin")} />
          </button>
        </div>
      </div>
    </div>
  );
}


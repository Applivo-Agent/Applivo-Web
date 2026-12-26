"use client";

import React from "react";
import {
  Bookmark,
  Send,
  Loader2,
  Check,
  Clock,
} from "lucide-react";
import { CompanyLogo } from "./company-logo";
import { cn, timeAgo } from "@/lib/utils";

interface JobRowProps {
  job: any;
  isSaved: boolean;
  appStatus?: string | null;
  isApplying: boolean;
  onSelect: () => void;
  onToggleSave: () => void;
  onApply: () => void;
  className?: string;
}

export function JobRow({
  job,
  isSaved,
  appStatus,
  isApplying,
  onSelect,
  onToggleSave,
  onApply,
  className,
}: JobRowProps) {
  // Only display AI match score if a genuine calculation exists
  const matchScore =
    job.analysis?.match_score != null && job.analysis.match_score > 0
      ? Math.round(job.analysis.match_score)
      : null;

  const cap = (v: string) =>
    v.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

  const workMode =
    job.work_mode && job.work_mode !== "unknown" && job.work_mode !== "UNKNOWN"
      ? cap(String(job.work_mode))
      : null;

  const employmentType =
    job.job_type && job.job_type !== "unknown" && job.job_type !== "UNKNOWN"
      ? cap(String(job.job_type))
      : "Full-time";

  const locationOrWorkMode = job.location?.trim() || workMode;

  const isApplied = appStatus === "APPLIED";
  const isQueued = appStatus === "QUEUED";

  const postedAgo = job.posted_at
    ? timeAgo(job.posted_at)
    : job.scraped_at
    ? timeAgo(job.scraped_at)
    : "Recently";

  return (
    <div
      onClick={onSelect}
      className={cn(
        "group flex items-center justify-between gap-4 sm:gap-6 px-4 sm:px-5 py-3.5 cursor-pointer transition-colors",
        "bg-[var(--app-card)] hover:bg-[var(--app-hover)] min-h-[64px]",
        "border-b border-[var(--app-border)] last:border-b-0",
        className
      )}
    >
      {/* ── 1. Logo + title + company ── */}
      <div className="flex items-center gap-3 min-w-0 flex-1 sm:flex-none sm:w-[42%]">
        <CompanyLogo
          src={job.company_logo_url}
          companyName={job.company_name}
          size="md"
        />

        <div className="min-w-0 flex-1">
          <h3
            className="font-semibold text-[13.5px] sm:text-[14px] text-[var(--app-text)] group-hover:underline truncate leading-snug"
            title={job.title}
          >
            {job.title}
          </h3>
          <p
            className="mt-0.5 text-[12px] text-[var(--app-text-dim)] truncate leading-tight"
            title={job.company_name || undefined}
          >
            {job.company_name || "Company not listed"}
          </p>
        </div>
      </div>

      {/* ── 2. Type, location and posted date as aligned columns (no separators needed) ── */}
      <div className="hidden sm:grid flex-1 min-w-0 grid-cols-[96px_minmax(0,1fr)] md:grid-cols-[96px_minmax(0,1fr)_88px] items-center gap-4 text-[12px]">
        <span className="font-medium text-[var(--app-text)] truncate">{employmentType}</span>
        <span className="text-[var(--app-text-dim)] truncate" title={locationOrWorkMode || undefined}>
          {locationOrWorkMode || "—"}
        </span>
        <span className="hidden md:block text-[var(--app-label)] tabular-nums truncate">{postedAgo}</span>
      </div>

      {/* ── 3. Right Section: Genuine AI Match + Bookmark + Apply Action ── */}
      <div className="flex items-center justify-end gap-2 shrink-0">
        {/* Real AI Fit Match Badge (Only when genuinely calculated) */}
        {matchScore != null && (
          <span
            className="hidden xs:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border tabular-nums bg-[var(--app-nested)] text-[var(--app-text)] border-[var(--app-border)] shrink-0"
            title={job.analysis?.analysis_basis === "title_only" ? "Based on title only: this posting had no description" : `Calculated Match Score: ${matchScore}%`}
          >
            {matchScore}%{job.analysis?.analysis_basis === "title_only" && " · title only"}
          </span>
        )}

        {/* Save / Bookmark Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave();
          }}
          aria-label={isSaved ? "Remove from saved jobs" : "Save job"}
          className={cn(
            "w-7 h-7 rounded-md border flex items-center justify-center transition-colors cursor-pointer shrink-0",
            isSaved
              ? "bg-[var(--app-text)] text-[var(--app-bg)] border-[var(--app-text)]"
              : "border-[var(--app-border)] bg-[var(--app-nested)] text-[var(--app-label)] hover:text-[var(--app-text)] hover:border-[var(--app-border-strong)]"
          )}
          title={isSaved ? "Saved" : "Save job"}
        >
          <Bookmark className={cn("w-3 h-3", isSaved && "fill-current")} />
        </button>

        {/* Apply Action / Status */}
        {isApplied ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-[var(--app-nested)] text-[var(--app-text)] border border-[var(--app-border)] shrink-0">
            <Check className="w-3 h-3 text-[var(--app-text)]" />
            <span>Applied</span>
          </span>
        ) : isQueued ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-[var(--app-nested)] text-[var(--app-text)] border border-[var(--app-border)] shrink-0">
            <Clock className="w-3 h-3 text-[var(--app-label)]" />
            <span>Queued</span>
          </span>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onApply();
            }}
            disabled={isApplying}
            className="h-7 px-3 rounded-md bg-[var(--app-text)] text-[var(--app-bg)] hover:opacity-90 text-[11.5px] font-semibold transition-opacity inline-flex items-center gap-1 shadow-2xs disabled:opacity-50 cursor-pointer shrink-0"
            title="Apply with Applivo Agent"
          >
            {isApplying ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Send className="w-3 h-3" />
            )}
            <span>Apply</span>
          </button>
        )}
      </div>
    </div>
  );
}

"use client";

import React from "react";
import {
  MapPin,
  Clock,
  Send,
  Bookmark,
  CheckCircle,
  ExternalLink,
  Target,
  Zap,
  Loader2,
  Check,
  ChevronRight,
} from "lucide-react";
import { CompanyLogo } from "./company-logo";
import { cn, timeAgo } from "@/lib/utils";
import { sourceLabel } from "@/components/dashboard/overview";

interface JobCardProps {
  job: any;
  isSaved: boolean;
  appStatus?: string | null;
  isApplying: boolean;
  onSelect: () => void;
  onToggleSave: () => void;
  onApply: () => void;
}

export function JobCard({
  job,
  isSaved,
  appStatus,
  isApplying,
  onSelect,
  onToggleSave,
  onApply,
}: JobCardProps) {
  const matchScore =
    job.analysis?.match_score != null ? Math.round(job.analysis.match_score) : null;

  const cap = (v: string) =>
    v.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

  // Format salary
  const hasSalary =
    (job.salary_min != null && job.salary_min > 0) ||
    (job.salary_max != null && job.salary_max > 0);
  const salaryText = hasSalary
    ? `₹${job.salary_min || "?"} – ${job.salary_max || "?"}K`
    : null;

  // Skills preview (up to 3 tags)
  const skills = (
    job.analysis?.matching_skills?.length
      ? job.analysis.matching_skills
      : job.analysis?.tech_stack?.length
      ? job.analysis.tech_stack
      : []
  ).slice(0, 3);

  const workMode =
    job.work_mode && job.work_mode !== "unknown" ? cap(String(job.work_mode)) : null;
  const jobType =
    job.job_type && job.job_type !== "unknown" ? cap(String(job.job_type)) : null;
  const expLevel =
    job.experience_level && job.experience_level !== "unknown" && job.experience_level !== "any"
      ? cap(String(job.experience_level))
      : null;

  const isApplied = appStatus === "APPLIED";
  const isQueued = appStatus === "QUEUED";

  return (
    <div
      className={cn(
        "rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-card)] p-4 sm:p-5",
        "flex flex-col justify-between transition-all duration-200 group relative",
        "hover:border-[var(--app-border-emph)] hover:shadow-sm"
      )}
    >
      {/* ── Top Header: Logo, Title, Company, Bookmark ── */}
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <CompanyLogo
              src={job.company_logo_url}
              companyName={job.company_name}
              size="md"
            />
            <div className="min-w-0">
              <button
                type="button"
                onClick={onSelect}
                className="text-left font-semibold text-[15px] text-[var(--app-text)] leading-snug line-clamp-1 hover:underline underline-offset-2 transition-colors block"
                title={job.title}
              >
                {job.title}
              </button>
              <div className="flex items-center gap-1.5 mt-0.5 text-[13px] text-[var(--app-text-dim)] truncate">
                <span className="truncate">{job.company_name || "Company not listed"}</span>
                {job.source && (
                  <span className="text-[11px] px-1.5 py-0.2 rounded bg-[var(--app-nested)] text-[var(--app-label)] border border-[var(--app-border)] shrink-0">
                    {sourceLabel(job.source)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave();
            }}
            aria-label={isSaved ? "Remove from saved jobs" : "Save job"}
            className={cn(
              "w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-all",
              isSaved
                ? "bg-[var(--app-text)] text-[var(--app-bg)] border-[var(--app-text)]"
                : "border-[var(--app-border)] bg-[var(--app-nested)] text-[var(--app-label)] hover:text-[var(--app-text)] hover:border-[var(--app-border-strong)]"
            )}
            title={isSaved ? "Saved (click to unsave)" : "Bookmark job"}
          >
            <Bookmark className={cn("w-3.5 h-3.5", isSaved && "fill-current")} />
          </button>
        </div>

        {/* ── Metadata Badges Row ── */}
        <div className="flex flex-wrap items-center gap-1.5 mt-3 text-[11.5px]">
          {job.location && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text-dim)]">
              <MapPin className="w-3 h-3 text-[var(--app-label)] shrink-0" />
              <span className="truncate max-w-[140px]">{job.location}</span>
            </span>
          )}
          {workMode && (
            <span
              className={cn(
                "px-2 py-0.5 rounded-md border text-[11px] font-medium",
                workMode.toLowerCase() === "remote"
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                  : "bg-[var(--app-nested)] text-[var(--app-text-dim)] border-[var(--app-border)]"
              )}
            >
              {workMode}
            </span>
          )}
          {jobType && (
            <span className="px-2 py-0.5 rounded-md bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text-dim)]">
              {jobType}
            </span>
          )}
          {expLevel && (
            <span className="px-2 py-0.5 rounded-md bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text-dim)]">
              {expLevel}
            </span>
          )}
          {salaryText && (
            <span className="px-2 py-0.5 rounded-md bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text)] font-medium">
              {salaryText}
            </span>
          )}
        </div>

        {/* ── Description Preview ── */}
        <p className="mt-2.5 text-[12.5px] text-[var(--app-text-dim)] line-clamp-2 leading-relaxed">
          {job.analysis?.ai_summary || job.description_clean || "No description preview available."}
        </p>

        {/* ── Skills Chips (if any) ── */}
        {skills.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 mt-2.5">
            {skills.map((s: string, idx: number) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded text-[11px] font-medium bg-[var(--app-nested)] text-[var(--app-text-dim)] border border-[var(--app-border)]"
              >
                {s}
              </span>
            ))}
            {(job.analysis?.matching_skills?.length || 0) > 3 && (
              <span className="text-[10.5px] text-[var(--app-label)] pl-0.5">
                +{(job.analysis?.matching_skills?.length || 0) - 3} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Card Footer: Match Score, Details, Apply ── */}
      <div className="mt-4 pt-3 border-t border-[var(--app-border)] flex items-center justify-between gap-2">
        {/* Match Score Indicator */}
        <div className="min-w-0">
          {matchScore != null ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-semibold border tabular-nums",
                matchScore >= 75
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                  : matchScore >= 60
                  ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                  : "bg-[var(--app-nested)] text-[var(--app-text-dim)] border-[var(--app-border)]"
              )}
              title={`AI Fit Score: ${matchScore}%`}
            >
              <Target className="w-3 h-3" />
              <span>{matchScore}% Match</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--app-label)]">
              Not scored
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSelect}
            className="h-8 px-3 rounded-lg border border-[var(--app-border)] bg-[var(--app-nested)] hover:bg-[var(--app-hover)] text-[12px] font-medium text-[var(--app-text)] transition-colors inline-flex items-center gap-1"
          >
            <span>Details</span>
          </button>

          {isApplied ? (
            <span className="h-8 px-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[12px] font-medium inline-flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5" />
              Applied
            </span>
          ) : isQueued ? (
            <span className="h-8 px-3 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text-dim)] text-[12px] font-medium inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Queued
            </span>
          ) : (
            <button
              type="button"
              onClick={onApply}
              disabled={isApplying}
              className="h-8 px-3.5 rounded-lg bg-[var(--app-text)] text-[var(--app-bg)] hover:opacity-90 text-[12px] font-medium transition-all inline-flex items-center gap-1.5 shadow-2xs disabled:opacity-50"
              title="Apply with the Applivo Agent"
            >
              {isApplying ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>Apply</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}


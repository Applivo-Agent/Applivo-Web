"use client";

import React, { useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  MapPin,
  Send,
  Bookmark,
  CheckCircle,
  Clock,
  ExternalLink,
  Briefcase,
  DollarSign,
  Calendar,
  Layers,
  GraduationCap,
  Building2,
  Loader2,
} from "lucide-react";
import { CompanyLogo } from "./company-logo";
import { cn, timeAgo } from "@/lib/utils";
import { sourceLabel } from "@/components/dashboard/overview";

/* ─── Normalize HTML & Plain Text Description ─── */
function normalizeDescription(raw: string): string {
  if (!raw) return "";
  // Convert HTML to formatted text if tags are detected
  if (/<[a-z][\s\S]*>/i.test(raw)) {
    return raw
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<\/div>/gi, "\n")
      .replace(/<li[^>]*>/gi, "\n• ")
      .replace(/<\/li>/gi, "")
      .replace(/<\/h[1-6]>/gi, ":\n\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
  return raw.trim();
}

/* ─── Formatted Job Description Component ─── */
function FormattedJobDescription({ text }: { text: string }) {
  const normalized = useMemo(() => normalizeDescription(text), [text]);

  const paragraphs = useMemo(() => {
    return normalized
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
  }, [normalized]);

  return (
    <div className="text-[13px] leading-relaxed text-[var(--app-text)] space-y-4 break-words">
      {paragraphs.map((para, pIdx) => {
        // Detect section headings (e.g. "Responsibilities:", "Qualifications:", "Overview:")
        const isHeader =
          (para.endsWith(":") || para.endsWith(": -")) &&
          para.length < 80 &&
          !para.includes("\n") &&
          !para.startsWith("•") &&
          !/^\d+\./.test(para);

        if (isHeader) {
          return (
            <h5
              key={pIdx}
              className="text-[13.5px] font-bold text-[var(--app-text)] pt-3 first:pt-0 border-t border-[var(--app-border)] first:border-0"
            >
              {para.replace(/:\s*-\s*$/, ":")}
            </h5>
          );
        }

        const lines = para.split("\n").map((l) => l.trim()).filter(Boolean);
        const hasListItems = lines.some((l) => l.startsWith("•") || /^\d+\./.test(l));

        if (hasListItems) {
          return (
            <div key={pIdx} className="space-y-1.5 pl-1">
              {lines.map((line, lIdx) => {
                const isHeadingLine =
                  line.endsWith(":") &&
                  line.length < 80 &&
                  lIdx === 0 &&
                  !line.startsWith("•") &&
                  !/^\d+\./.test(line);

                if (isHeadingLine) {
                  return (
                    <h5
                      key={lIdx}
                      className="text-[13.5px] font-bold text-[var(--app-text)] pt-2 first:pt-0"
                    >
                      {line}
                    </h5>
                  );
                }

                if (line.startsWith("•")) {
                  return (
                    <div key={lIdx} className="flex items-start gap-2 text-[var(--app-text-dim)]">
                      <span className="text-[var(--app-label)] select-none mt-0.5">•</span>
                      <span>{line.replace(/^•\s*/, "")}</span>
                    </div>
                  );
                }

                const numMatch = line.match(/^(\d+\.)\s*(.*)$/);
                if (numMatch) {
                  return (
                    <div key={lIdx} className="flex items-start gap-2 text-[var(--app-text-dim)]">
                      <span className="text-[var(--app-label)] font-mono text-[11px] select-none mt-0.5 shrink-0">
                        {numMatch[1]}
                      </span>
                      <span>{numMatch[2]}</span>
                    </div>
                  );
                }

                return (
                  <p key={lIdx} className="text-[var(--app-text-dim)]">
                    {line}
                  </p>
                );
              })}
            </div>
          );
        }

        return (
          <p key={pIdx} className="text-[var(--app-text-dim)] leading-relaxed">
            {para}
          </p>
        );
      })}
    </div>
  );
}

interface JobDetailsDrawerProps {
  job: any | null;
  isSaved: boolean;
  appStatus?: string | null;
  isApplying: boolean;
  isAnalyzing: boolean;
  onClose: () => void;
  onToggleSave: () => void;
  onApply: () => void;
  onAnalyze: () => void;
}

export function JobDetailsDrawer({
  job,
  isSaved,
  appStatus,
  isApplying,
  isAnalyzing,
  onClose,
  onToggleSave,
  onApply,
  onAnalyze,
}: JobDetailsDrawerProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && job) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [job, onClose]);

  if (!job) return null;

  const cap = (v: string) =>
    v.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

  // Salary formatter
  const formatSalary = (
    min?: number | null,
    max?: number | null,
    currency?: string | null
  ) => {
    if (!min && !max) return null;
    const curr =
      currency === "USD"
        ? "$"
        : currency === "EUR"
        ? "€"
        : currency === "GBP"
        ? "£"
        : currency === "INR"
        ? "₹"
        : currency
        ? `${currency} `
        : "";

    const formatNum = (n: number) => {
      if (n >= 10000000) return `${(n / 10000000).toFixed(1).replace(/\.0$/, "")}Cr`;
      if (n >= 100000) return `${(n / 100000).toFixed(1).replace(/\.0$/, "")}L`;
      if (n >= 1000) return `${Math.round(n / 1000)}k`;
      return n.toLocaleString();
    };

    if (min && max && min !== max) {
      return `${curr}${formatNum(min)} – ${curr}${formatNum(max)}`;
    }
    if (min) return `${curr}${formatNum(min)}`;
    if (max) return `Up to ${curr}${formatNum(max)}`;
    return null;
  };

  const salaryText = formatSalary(
    job.salary_min,
    job.salary_max,
    job.salary_currency
  );

  const workMode =
    job.work_mode && job.work_mode !== "unknown" && job.work_mode !== "UNKNOWN"
      ? cap(String(job.work_mode))
      : null;

  const employmentType =
    job.job_type && job.job_type !== "unknown" && job.job_type !== "UNKNOWN"
      ? cap(String(job.job_type))
      : null;

  const experienceLevel =
    job.experience_level &&
    job.experience_level !== "any" &&
    job.experience_level !== "unknown"
      ? cap(String(job.experience_level))
      : null;

  const departmentOrCategory =
    job.department || job.analysis?.role_category
      ? cap(String(job.department || job.analysis?.role_category))
      : null;

  const postedAgo = job.posted_at
    ? timeAgo(job.posted_at)
    : job.scraped_at
    ? timeAgo(job.scraped_at)
    : null;

  const isApplied = appStatus === "APPLIED";
  const isQueued = appStatus === "QUEUED";

  // Only consider match score genuine if greater than 0
  const matchScore =
    job.analysis?.match_score != null && job.analysis.match_score > 0
      ? Math.round(job.analysis.match_score)
      : null;

  // Skills aggregation
  const allSkills = Array.from(
    new Set([
      ...(job.analysis?.required_skills || []),
      ...(job.analysis?.preferred_skills || []),
      ...(job.analysis?.tech_stack || []),
    ])
  ).filter(Boolean);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 !m-0 flex justify-end">
        {/* Subtle Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        />

        {/* ── Slide-Over Panel (580–640px wide on desktop) ── */}
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 30, stiffness: 320 }}
          className="relative z-10 w-full sm:w-[580px] md:w-[640px] max-w-[95vw] bg-[var(--app-card)] border-l border-[var(--app-border)] shadow-2xl flex flex-col h-full overflow-hidden"
        >
          {/* ── 1. Drawer Header ── */}
          <div className="p-4 sm:p-5 border-b border-[var(--app-border)] flex items-start justify-between gap-3 bg-[var(--app-inset)] shrink-0">
            <div className="flex items-start gap-3.5 min-w-0">
              <CompanyLogo
                src={job.company_logo_url}
                companyName={job.company_name}
                size="lg"
              />
              <div className="min-w-0">
                <h2
                  className="text-[17px] font-bold text-[var(--app-text)] tracking-tight leading-snug truncate"
                  title={job.title}
                >
                  {job.title}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-[12.5px] text-[var(--app-text-dim)]">
                  <span className="font-semibold text-[var(--app-text)]">
                    {job.company_name || "Company"}
                  </span>
                  {job.source && (
                    <>
                      <span className="text-[var(--app-border-strong)]">•</span>
                      <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[var(--app-nested)] border border-[var(--app-border)] font-medium text-[var(--app-text-dim)]">
                        via {sourceLabel(job.source)}
                      </span>
                    </>
                  )}
                  {postedAgo && (
                    <>
                      <span className="text-[var(--app-border-strong)]">•</span>
                      <span className="text-[11.5px] text-[var(--app-label)]">
                        Posted {postedAgo}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-[var(--app-card)] border border-[var(--app-border)] text-[var(--app-label)] hover:text-[var(--app-text)] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              title="Close (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* ── 2. Action Toolbar (Always accessible at top) ── */}
          <div className="px-4 sm:px-5 py-2.5 border-b border-[var(--app-border)] flex items-center justify-between gap-2 bg-[var(--app-card)] shrink-0">
            <div className="flex items-center gap-2">
              {isApplied ? (
                <span className="h-8 px-3.5 bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text)] rounded-lg text-[12px] font-semibold flex items-center gap-1.5 shadow-2xs">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Applied</span>
                </span>
              ) : isQueued ? (
                <span className="h-8 px-3.5 bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text)] rounded-lg text-[12px] font-semibold flex items-center gap-1.5 shadow-2xs">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Queued for Agent</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onApply}
                  disabled={isApplying}
                  className="h-8 px-4 bg-[var(--app-text)] text-[var(--app-bg)] hover:opacity-90 rounded-lg text-[12px] font-semibold transition-opacity flex items-center gap-1.5 shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isApplying ? "Queuing…" : "Apply with Agent"}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onToggleSave}
                className={cn(
                  "h-8 px-3 rounded-lg border text-[12px] font-medium transition-colors flex items-center gap-1.5 cursor-pointer",
                  isSaved
                    ? "bg-[var(--app-text)] text-[var(--app-bg)] border-[var(--app-text)]"
                    : "bg-[var(--app-nested)] text-[var(--app-text)] border-[var(--app-border)] hover:bg-[var(--app-hover)]"
                )}
              >
                <Bookmark className={cn("w-3.5 h-3.5", isSaved && "fill-current")} />
                <span>{isSaved ? "Saved" : "Save"}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {!job.analysis && (
                <button
                  type="button"
                  onClick={onAnalyze}
                  disabled={isAnalyzing}
                  className="h-8 px-3 bg-[var(--app-nested)] border border-[var(--app-border)] hover:bg-[var(--app-hover)] text-[var(--app-text)] rounded-lg text-[11.5px] font-medium flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                  title="Run AI Match Score Analysis"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Analyzing…</span>
                    </>
                  ) : (
                    <span>Run Analysis</span>
                  )}
                </button>
              )}

              {job.source_url && (
                <a
                  href={job.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-8 px-2.5 bg-[var(--app-nested)] border border-[var(--app-border)] hover:bg-[var(--app-hover)] text-[var(--app-text)] rounded-lg text-[11.5px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="View original posting"
                >
                  <span>Original Post</span>
                  <ExternalLink className="w-3 h-3 text-[var(--app-label)]" />
                </a>
              )}
            </div>
          </div>

          {/* ── 3. Scrollable Content Area ── */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-5">
            {/* ── Standardized Job Overview (Fixed 6-field metadata grid in consistent order) ── */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 rounded-xl border border-[var(--app-border)] bg-[var(--app-inset)]/60 text-[12px]">
              {/* 1. Location */}
              <div>
                <span className="text-[11px] text-[var(--app-label)] flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[var(--app-label)]" />
                  <span>Location</span>
                </span>
                <span
                  className={cn(
                    "text-[12.5px] mt-0.5 block truncate",
                    job.location
                      ? "font-semibold text-[var(--app-text)]"
                      : "font-normal text-[var(--app-text-dim)]"
                  )}
                  title={job.location || "Not specified"}
                >
                  {job.location || "Not specified"}
                </span>
              </div>

              {/* 2. Employment Type */}
              <div>
                <span className="text-[11px] text-[var(--app-label)] flex items-center gap-1">
                  <Briefcase className="w-3 h-3 text-[var(--app-label)]" />
                  <span>Employment Type</span>
                </span>
                <span
                  className={cn(
                    "text-[12.5px] mt-0.5 block truncate",
                    employmentType
                      ? "font-semibold text-[var(--app-text)]"
                      : "font-normal text-[var(--app-text-dim)]"
                  )}
                >
                  {employmentType || "Not specified"}
                </span>
              </div>

              {/* 3. Work Mode */}
              <div>
                <span className="text-[11px] text-[var(--app-label)] flex items-center gap-1">
                  <Layers className="w-3 h-3 text-[var(--app-label)]" />
                  <span>Work Mode</span>
                </span>
                <span
                  className={cn(
                    "text-[12.5px] mt-0.5 block truncate",
                    workMode
                      ? "font-semibold text-[var(--app-text)]"
                      : "font-normal text-[var(--app-text-dim)]"
                  )}
                >
                  {workMode || "Not specified"}
                </span>
              </div>

              {/* 4. Experience Level */}
              <div>
                <span className="text-[11px] text-[var(--app-label)] flex items-center gap-1">
                  <GraduationCap className="w-3 h-3 text-[var(--app-label)]" />
                  <span>Experience Level</span>
                </span>
                <span
                  className={cn(
                    "text-[12.5px] mt-0.5 block truncate",
                    experienceLevel
                      ? "font-semibold text-[var(--app-text)]"
                      : "font-normal text-[var(--app-text-dim)]"
                  )}
                >
                  {experienceLevel || "Not specified"}
                </span>
              </div>

              {/* 5. Salary / Compensation */}
              <div>
                <span className="text-[11px] text-[var(--app-label)] flex items-center gap-1">
                  <DollarSign className="w-3 h-3 text-[var(--app-label)]" />
                  <span>Compensation</span>
                </span>
                <span
                  className={cn(
                    "text-[12.5px] mt-0.5 block truncate",
                    salaryText
                      ? "font-semibold text-[var(--app-text)]"
                      : "font-normal text-[var(--app-text-dim)]"
                  )}
                >
                  {salaryText || "Not specified"}
                </span>
              </div>

              {/* 6. Department or Job Category */}
              <div>
                <span className="text-[11px] text-[var(--app-label)] flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-[var(--app-label)]" />
                  <span>Department</span>
                </span>
                <span
                  className={cn(
                    "text-[12.5px] mt-0.5 block truncate",
                    departmentOrCategory
                      ? "font-semibold text-[var(--app-text)]"
                      : "font-normal text-[var(--app-text-dim)]"
                  )}
                >
                  {departmentOrCategory || "Not specified"}
                </span>
              </div>
            </div>

            {/* ── AI Match Assessment (Only if genuine analysis exists, no decorative sparkle) ── */}
            {matchScore != null && (
              <div className="p-3.5 rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-bold text-[var(--app-text)]">
                    AI Fit Assessment
                  </span>
                  <span className="text-[11.5px] font-bold px-2 py-0.5 rounded-full border bg-[var(--app-nested)] text-[var(--app-text)] border-[var(--app-border)]">
                    {matchScore}% Match{job.analysis?.analysis_basis === "title_only" && " · Based on title only"}
                  </span>
                </div>

                {(job.analysis?.ai_summary || job.analysis?.ai_recommendation || job.analysis?.overall_reasoning) && (
                  <p className="text-[12px] text-[var(--app-text-dim)] leading-relaxed">
                    {job.analysis.ai_summary || job.analysis.ai_recommendation || job.analysis.overall_reasoning}
                  </p>
                )}

                {job.analysis?.matching_skills?.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <span className="text-[11px] text-[var(--app-label)] block font-medium">
                      Matched Skills:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {job.analysis.matching_skills.map((t: string) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded text-[10.5px] font-medium bg-[var(--app-nested)] text-[var(--app-text)] border border-[var(--app-border)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {job.analysis?.missing_skills?.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <span className="text-[11px] text-[var(--app-label)] block font-medium">
                      Missing Skills:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {job.analysis.missing_skills.map((t: string) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded text-[10.5px] font-medium bg-[var(--app-inset)] text-[var(--app-text-dim)] border border-[var(--app-border)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── Job Description Section ── */}
            <div className="space-y-2.5">
              <h4 className="text-[14px] font-bold text-[var(--app-text)] tracking-tight">
                Job Description
              </h4>

              {job.description_clean && job.description_clean.trim().length > 0 ? (
                <div className="p-4 rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] shadow-2xs">
                  <FormattedJobDescription text={job.description_clean} />
                </div>
              ) : (
                <div className="p-6 rounded-xl border border-[var(--app-border)] bg-[var(--app-nested)]/50 text-center space-y-2">
                  <p className="text-[12.5px] text-[var(--app-text-dim)]">
                    Full job description is unavailable. View the original posting.
                  </p>
                  {job.source_url && (
                    <a
                      href={job.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--app-text)] text-[var(--app-bg)] text-[11.5px] font-semibold hover:opacity-90 transition-opacity"
                    >
                      <span>View on {sourceLabel(job.source)}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* ── Additional Information (Only when actual data exists) ── */}
            {(allSkills.length > 0 || job.company_website || job.expires_at) && (
              <div className="space-y-2.5 pt-2">
                <h4 className="text-[13.5px] font-bold text-[var(--app-text)] tracking-tight">
                  Additional Details
                </h4>

                <div className="p-3.5 rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] space-y-3 text-[12px]">
                  {allSkills.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] text-[var(--app-label)] block font-medium">
                        Skills & Technologies
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {allSkills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded text-[11px] font-medium bg-[var(--app-nested)] text-[var(--app-text)] border border-[var(--app-border)]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {job.company_website && (
                    <div className="flex items-center justify-between pt-1 border-t border-[var(--app-border)]">
                      <span className="text-[11px] text-[var(--app-label)]">
                        Company Website
                      </span>
                      <a
                        href={job.company_website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[12px] font-medium text-[var(--app-text)] hover:underline inline-flex items-center gap-1"
                      >
                        <span>Visit website</span>
                        <ExternalLink className="w-3 h-3 text-[var(--app-label)]" />
                      </a>
                    </div>
                  )}

                  {job.expires_at && (
                    <div className="flex items-center justify-between pt-1 border-t border-[var(--app-border)]">
                      <span className="text-[11px] text-[var(--app-label)] flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>Application Deadline</span>
                      </span>
                      <span className="text-[12px] font-medium text-[var(--app-text)]">
                        {new Date(job.expires_at).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── Provenance Footer ── */}
            <div className="text-[11px] text-[var(--app-label)] flex flex-wrap items-center justify-between gap-2 border-t border-[var(--app-border)] pt-3 pb-1">
              <span>
                Discovered via <span className="font-semibold text-[var(--app-text)] capitalize">{sourceLabel(job.source)}</span>
              </span>
              {job.scraped_at && (
                <span>Indexed {timeAgo(job.scraped_at)}</span>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

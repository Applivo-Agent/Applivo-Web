"use client";

import React from "react";
import { Check, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterState {
  source: string;
  job_type: string;
  work_mode: string;
  min_match_score: number;
  keyword: string;
  location: string;
  status: string;
  sort_by: string;
  experience_level?: string;
  salary_min?: number;
}

interface JobFilterSidebarProps {
  filters: FilterState;
  activeCount: number;
  onUpdateFilter: (key: keyof FilterState, value: any) => void;
  onClearAll: () => void;
  onCloseMobile?: () => void;
  className?: string;
}

const JOB_TYPES = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "internship", label: "Internship" },
  { value: "contract", label: "Contract" },
];

const WORK_MODES = [
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
  { value: "onsite", label: "On-site" },
];

const EXPERIENCE_LEVELS = [
  { value: "entry", label: "Entry-level" },
  { value: "mid", label: "Mid-level" },
  { value: "senior", label: "Senior-level" },
];

function CompactCheckbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="flex w-full items-center justify-between py-1.5 px-1.5 rounded-md hover:bg-[var(--app-hover)] transition-colors group cursor-pointer text-left select-none"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={cn(
            "w-4 h-4 rounded-[4px] border flex items-center justify-center transition-all shrink-0",
            checked
              ? "bg-[var(--app-text)] border-[var(--app-text)] text-[var(--app-bg)] shadow-2xs"
              : "border-[var(--app-border-strong)] bg-transparent group-hover:border-[var(--app-text)]"
          )}
        >
          {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
        </div>
        <span
          className={cn(
            "text-[13px] transition-colors truncate",
            checked
              ? "font-medium text-[var(--app-text)]"
              : "text-[var(--app-text-dim)] group-hover:text-[var(--app-text)]"
          )}
        >
          {label}
        </span>
      </div>
    </button>
  );
}

export function JobFilterSidebar({
  filters,
  activeCount,
  onUpdateFilter,
  onClearAll,
  className,
}: JobFilterSidebarProps) {
  const isSalaryOnly = (filters.salary_min || 0) > 0;

  return (
    <aside className={cn("w-full space-y-0 text-[12px] select-none", className)}>
      {/* ── Sidebar Header: Filters + Clear Filters Action ── */}
      <div className="flex items-center justify-between pb-3.5 border-b border-[var(--app-border)]">
        <div className="flex items-center gap-1.5">
          <span className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight">
            Filters
          </span>
          {activeCount > 0 && (
            <span className="rounded bg-[var(--app-nested)] border border-[var(--app-border)] px-1.5 py-0.2 text-[10.5px] font-semibold text-[var(--app-text)] tabular-nums">
              {activeCount}
            </span>
          )}
        </div>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--app-label)] hover:text-[var(--app-text)] transition-colors cursor-pointer"
            title="Clear all filters"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>Clear filters</span>
          </button>
        )}
      </div>

      {/* ── 1. Job Type Section ── */}
      <div className="py-4 border-b border-[var(--app-border)]">
        <h4 className="text-[13px] font-semibold text-[var(--app-text)] pb-2">
          Job Type
        </h4>
        <div className="space-y-1">
          {JOB_TYPES.map((type) => {
            const isSelected = filters.job_type === type.value;
            return (
              <CompactCheckbox
                key={type.value}
                label={type.label}
                checked={isSelected}
                onChange={() =>
                  onUpdateFilter("job_type", isSelected ? "" : type.value)
                }
              />
            );
          })}
        </div>
      </div>

      {/* ── 2. Work Mode Section ── */}
      <div className="py-4 border-b border-[var(--app-border)]">
        <h4 className="text-[13px] font-semibold text-[var(--app-text)] pb-2">
          Work Mode
        </h4>
        <div className="space-y-1">
          {WORK_MODES.map((mode) => {
            const isSelected = filters.work_mode === mode.value;
            return (
              <CompactCheckbox
                key={mode.value}
                label={mode.label}
                checked={isSelected}
                onChange={() =>
                  onUpdateFilter("work_mode", isSelected ? "" : mode.value)
                }
              />
            );
          })}
        </div>
      </div>

      {/* ── 3. Experience Section ── */}
      <div className="py-4 border-b border-[var(--app-border)]">
        <h4 className="text-[13px] font-semibold text-[var(--app-text)] pb-2">
          Experience
        </h4>
        <div className="space-y-1">
          {EXPERIENCE_LEVELS.map((exp) => {
            const isSelected = filters.experience_level === exp.value;
            return (
              <CompactCheckbox
                key={exp.value}
                label={exp.label}
                checked={isSelected}
                onChange={() =>
                  onUpdateFilter("experience_level", isSelected ? "" : exp.value)
                }
              />
            );
          })}
        </div>
      </div>

      {/* ── 4. Salary Section (With salary only toggle) ── */}
      <div className="py-4">
        <div className="flex items-center justify-between py-1.5 px-1.5">
          <span className="text-[13px] font-medium text-[var(--app-text)]">
            With salary only
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={isSalaryOnly}
            onClick={() => onUpdateFilter("salary_min", isSalaryOnly ? 0 : 1)}
            className={cn(
              "w-7 h-4 rounded-full transition-colors relative focus:outline-none p-0.5 cursor-pointer",
              isSalaryOnly
                ? "bg-[var(--app-text)]"
                : "bg-[var(--app-nested)] border border-[var(--app-border)]"
            )}
          >
            <span
              className={cn(
                "block w-3 h-3 rounded-full bg-[var(--app-card)] shadow-xs transition-transform duration-200",
                isSalaryOnly ? "translate-x-3" : "translate-x-0"
              )}
            />
          </button>
        </div>
      </div>
    </aside>
  );
}

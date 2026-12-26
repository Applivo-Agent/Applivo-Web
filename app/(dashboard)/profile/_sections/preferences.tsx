"use client";

import { JOB_TITLES } from "@/lib/job-titles";
import React, { useState, useEffect } from "react";
import {
  Loader2,
  Save,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { primaryBtnCls, inputCls, TagInput, useSaver, SaveHint } from "@/components/settings/controls";

interface CareerPreferencesSectionProps {
  profile: any;
  onUpdate: (data: Record<string, any>) => Promise<any>;
  isUpdating: boolean;
}

const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];

export function CareerPreferencesSection({
  profile,
  onUpdate,
  isUpdating,
}: CareerPreferencesSectionProps) {
  const saver = useSaver();

  const [form, setForm] = useState({
    desired_roles: [] as string[],
    desired_locations: [] as string[],
    open_to_remote: true,
    open_to_hybrid: true,
    experience_level: "ENTRY",
    min_salary: "",
    preferred_company_size: [] as string[],
    preferred_industries: [] as string[],
    avoid_companies: [] as string[],
  });

  useEffect(() => {
    if (profile) {
      setForm({
        desired_roles: Array.isArray(profile.desired_roles) ? profile.desired_roles : [],
        desired_locations: Array.isArray(profile.desired_locations) ? profile.desired_locations : [],
        open_to_remote: profile.open_to_remote ?? true,
        open_to_hybrid: profile.open_to_hybrid ?? true,
        experience_level: profile.experience_level || "ENTRY",
        min_salary: profile.min_salary != null ? String(profile.min_salary) : "",
        preferred_company_size: Array.isArray(profile.preferred_company_size)
          ? profile.preferred_company_size
          : [],
        preferred_industries: Array.isArray(profile.preferred_industries)
          ? profile.preferred_industries
          : [],
        avoid_companies: Array.isArray(profile.avoid_companies) ? profile.avoid_companies : [],
      });
    }
  }, [profile]);

  const handleToggleCompanySize = (size: string) => {
    setForm((prev) => {
      const exists = prev.preferred_company_size.includes(size);
      const updated = exists
        ? prev.preferred_company_size.filter((s) => s !== size)
        : [...prev.preferred_company_size, size];
      return { ...prev, preferred_company_size: updated };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saver.run(async () => {
      const parsedSalary = form.min_salary.trim() ? parseInt(form.min_salary.trim(), 10) : null;
      await onUpdate({
        desired_roles: form.desired_roles,
        desired_locations: form.desired_locations,
        open_to_remote: form.open_to_remote,
        open_to_hybrid: form.open_to_hybrid,
        experience_level: form.experience_level,
        min_salary: Number.isNaN(parsedSalary) ? null : parsedSalary,
        preferred_company_size: form.preferred_company_size,
        preferred_industries: form.preferred_industries,
        avoid_companies: form.avoid_companies,
      });
      toast.success("Career preferences saved");
    });
  };

  return (
    <form onSubmit={handleSave}>
      <section className="overflow-hidden rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
        <header className="flex flex-col gap-3 border-b border-[var(--app-border)] bg-[var(--app-nested)]/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h3 className="text-[14px] font-semibold tracking-tight text-[var(--app-text)]">Career preferences</h3>
            <p className="mt-0.5 text-[12px] text-[var(--app-text-dim)]">Applivo uses these to choose which jobs to match and apply to.</p>
          </div>
          <div className="flex items-center gap-3">
            <SaveHint state={saver.state} error={saver.error} />
            <button type="submit" disabled={saver.busy || isUpdating} className={primaryBtnCls}>
              {saver.busy || isUpdating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save</span>
            </button>
          </div>
        </header>

        <PrefRow label="Target job titles" hint="Roles Applivo should look for. Pick from the list, or type your own and press Enter.">
          <TagInput
            value={form.desired_roles}
            onChange={(roles) => setForm({ ...form, desired_roles: roles })}
            placeholder="e.g. Backend Development"
            label="Target job titles"
            suggestions={JOB_TITLES}
          />
        </PrefRow>

        <PrefRow label="Preferred locations" hint="Cities or regions you are open to.">
          <TagInput
            value={form.desired_locations}
            onChange={(locs) => setForm({ ...form, desired_locations: locs })}
            placeholder="e.g. Bengaluru"
            label="Preferred locations"
          />
        </PrefRow>

        <PrefRow label="Work arrangement">
          <div className="flex flex-wrap gap-x-6 gap-y-2.5 pt-1">
            {([
              ["open_to_remote", "Remote"],
              ["open_to_hybrid", "Hybrid"],
            ] as const).map(([key, text]) => (
              <label key={key} className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[var(--app-text)]">
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                  className="h-4 w-4 rounded border-[var(--app-border-strong)] accent-current"
                />
                {text}
              </label>
            ))}
          </div>
        </PrefRow>

        <PrefRow label="Experience level">
          <select
            value={form.experience_level}
            onChange={(e) => setForm({ ...form, experience_level: e.target.value })}
            className={cn(inputCls, "bg-[var(--app-menu)]")}
          >
            <option value="ENTRY">Entry level (0–2 years)</option>
            <option value="MID">Mid level (2–5 years)</option>
            <option value="SENIOR">Senior (5–8 years)</option>
            <option value="LEAD">Lead / Staff (8–12 years)</option>
            <option value="EXECUTIVE">Executive / Director (12+ years)</option>
          </select>
        </PrefRow>

        <PrefRow label="Minimum salary" hint="Yearly. Jobs paying less are flagged in match results.">
          <div className="relative max-w-xs">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[var(--app-text-dim)]">₹</span>
            <input
              type="number"
              min={0}
              value={form.min_salary === "0" ? "" : form.min_salary}
              onChange={(e) => setForm({ ...form, min_salary: e.target.value })}
              placeholder="e.g. 600000"
              className={cn(inputCls, "pl-7")}
            />
          </div>
        </PrefRow>

        <PrefRow label="Company size" hint="Number of employees.">
          <div className="flex flex-wrap gap-1.5">
            {COMPANY_SIZES.map((size) => {
              const isSelected = form.preferred_company_size.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleToggleCompanySize(size)}
                  className={cn(
                    "inline-flex h-7 items-center gap-1 rounded-md border px-2.5 text-[12.5px] transition-colors",
                    isSelected
                      ? "border-[var(--app-border-emph,#a1a1aa)] bg-[var(--app-nested)] font-medium text-[var(--app-text)]"
                      : "border-[var(--app-border)] text-[var(--app-text-dim)] hover:text-[var(--app-text)]"
                  )}
                >
                  {isSelected && <Check className="h-3 w-3" />}
                  {size}
                </button>
              );
            })}
          </div>
        </PrefRow>

        <PrefRow label="Industries" hint="e.g. Fintech, HealthTech, AI.">
          <TagInput
            value={form.preferred_industries}
            onChange={(inds) => setForm({ ...form, preferred_industries: inds })}
            placeholder="Add an industry"
            label="Industries"
          />
        </PrefRow>

        <PrefRow label="Companies to avoid" hint="Applivo never applies to these, e.g. your current employer.">
          <TagInput
            value={form.avoid_companies}
            onChange={(comps) => setForm({ ...form, avoid_companies: comps })}
            placeholder="Add a company"
            label="Companies to avoid"
          />
        </PrefRow>
      </section>
    </form>
  );
}

function PrefRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-2.5 border-b border-dashed border-[var(--app-border)] px-5 py-4 last:border-b-0 md:grid-cols-[240px_minmax(0,1fr)] md:gap-8">
      <div>
        <div className="text-[13px] font-medium text-[var(--app-text)]">{label}</div>
        {hint && <p className="mt-0.5 text-[12px] leading-snug text-[var(--app-text-dim)]">{hint}</p>}
      </div>
      <div className="min-w-0 max-w-xl">{children}</div>
    </div>
  );
}

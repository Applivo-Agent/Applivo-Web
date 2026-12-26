"use client";

import React, { useState, useMemo } from "react";
import { Plus, X, Search, Check, Star } from "lucide-react";
import {
  SKILL_CATEGORIES,
  searchClientSkills,
  inferCategory,
  type SkillTaxonomyItem,
} from "@/lib/skillTaxonomy";
import { toast } from "sonner";

export interface SkillEntry {
  name: string;
  category?: string;
  is_primary: boolean;
}

interface SkillsStepProps {
  skills: SkillEntry[];
  onSkillsChange: (skills: SkillEntry[]) => void;
}

export function SkillsStep({ skills, onSkillsChange }: SkillsStepProps) {
  const [skillName, setSkillName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("auto");
  const [isPrimary, setIsPrimary] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const primaryCount = useMemo(
    () => skills.filter((s) => s.is_primary).length,
    [skills]
  );

  const handleAddSkill = (nameToAdd?: string, catToAdd?: string, primaryToAdd?: boolean) => {
    const rawName = (nameToAdd ?? skillName).trim();
    if (!rawName) return;

    // Check duplicate (case-insensitive & trimmed)
    const exists = skills.some(
      (s) => s.name.trim().toLowerCase() === rawName.toLowerCase()
    );
    if (exists) {
      toast.info(`"${rawName}" is already in your skills list.`);
      return;
    }

    const assignedCategory =
      catToAdd ||
      (selectedCategory !== "auto" ? selectedCategory : inferCategory(rawName));

    const newSkill: SkillEntry = {
      name: rawName,
      category: assignedCategory,
      is_primary: primaryToAdd ?? isPrimary,
    };

    onSkillsChange([...skills, newSkill]);
    if (!nameToAdd) {
      setSkillName("");
      setIsPrimary(false);
    }
  };

  const handleRemoveSkill = (index: number) => {
    onSkillsChange(skills.filter((_, i) => i !== index));
  };

  const togglePrimary = (index: number) => {
    onSkillsChange(
      skills.map((s, i) =>
        i === index ? { ...s, is_primary: !s.is_primary } : s
      )
    );
  };

  // Autocomplete suggestions
  const suggestedSkills = useMemo(() => {
    const results = searchClientSkills(
      searchQuery,
      categoryFilter !== "all" ? categoryFilter : undefined,
      30
    );
    // Filter out skills already added
    return results.filter(
      (item) =>
        !skills.some(
          (s) => s.name.trim().toLowerCase() === item.name.toLowerCase()
        )
    );
  }, [searchQuery, categoryFilter, skills]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[17px] font-semibold text-[var(--app-text)] tracking-tight">
          Skills & Technologies
        </h2>
        <p className="text-[12.5px] text-[var(--app-text-dim)] mt-0.5">
          Select or add your technical competencies. Our matching algorithm uses these to score job opportunities.
        </p>
      </div>

      {/* Input bar */}
      <div className="p-3.5 rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-nested)] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="sm:col-span-6">
            <label className="block text-[11px] font-medium text-[var(--app-text-dim)] mb-1">
              Skill Name
            </label>
            <input
              type="text"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              placeholder="e.g. Python, React, PostgreSQL, Docker…"
              className="w-full h-9 px-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)] transition-colors"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[11px] font-medium text-[var(--app-text-dim)] mb-1">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[12.5px] text-[var(--app-text)] focus:outline-none focus:border-[var(--app-text-dim)] transition-colors"
            >
              <option value="auto">Auto-detect category</option>
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 flex items-end">
            <button
              type="button"
              onClick={() => handleAddSkill()}
              className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--app-text)] text-[var(--app-bg)] text-[12.5px] font-semibold hover:opacity-90 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 text-[11.5px] text-[var(--app-text-dim)]">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none hover:text-[var(--app-text)]">
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="rounded accent-[var(--app-text)] h-3.5 w-3.5"
            />
            Mark as core / primary skill
          </label>
          <span className="text-[var(--app-label)]">
            {skills.length} added · {primaryCount} primary
          </span>
        </div>
      </div>

      {/* Two-Column Responsive Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left Panel: Selected Skills */}
        <div className="rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-nested)] flex flex-col min-h-[280px] max-h-[360px]">
          <div className="p-3 border-b border-[var(--app-border-strong)] flex items-center justify-between">
            <div>
              <h3 className="text-[13px] font-semibold text-[var(--app-text)]">
                Selected Skills ({skills.length})
              </h3>
              <p className="text-[11px] text-[var(--app-label)]">Click circle to mark primary</p>
            </div>
            {skills.length > 0 && (
              <button
                type="button"
                onClick={() => onSkillsChange([])}
                className="text-[11px] text-[var(--app-text-dim)] hover:text-red-400 transition-colors"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="p-2.5 overflow-y-auto space-y-1.5 flex-1">
            {skills.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[var(--app-label)]">
                <p className="text-[12.5px]">No skills added yet.</p>
                <p className="text-[11px] mt-1">Pick from suggestions or type above.</p>
              </div>
            ) : (
              skills.map((skill, idx) => (
                <div
                  key={`${skill.name}-${idx}`}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] hover:bg-[var(--app-active)] transition-colors group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={() => togglePrimary(idx)}
                      title={skill.is_primary ? "Core skill (active)" : "Mark as core skill"}
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                        skill.is_primary
                          ? "bg-[var(--app-text)] border-[var(--app-text)] text-[var(--app-bg)]"
                          : "border-[var(--app-border-strong)] hover:border-[var(--app-border-emph)]"
                      }`}
                    >
                      {skill.is_primary && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </button>
                    <span className="text-[12.5px] font-medium text-[var(--app-text)] truncate">
                      {skill.name}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--app-nested)] text-[var(--app-text-dim)] border border-[var(--app-border-strong)] shrink-0">
                      {skill.category || "General"}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(idx)}
                    className="text-[var(--app-label)] hover:text-[var(--app-text)] p-1 rounded transition-colors"
                    aria-label={`Remove ${skill.name}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Panel: Suggested Skills */}
        <div className="rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-nested)] flex flex-col min-h-[280px] max-h-[360px]">
          <div className="p-3 border-b border-[var(--app-border-strong)] space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-semibold text-[var(--app-text)]">
                Suggested Skills
              </h3>
              <span className="text-[11px] text-[var(--app-label)]">
                {suggestedSkills.length} matches
              </span>
            </div>

            {/* Quick search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--app-label)] absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter suggestions (e.g. AI, Python)…"
                className="w-full h-8 pl-8 pr-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[12px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-2.5 text-[var(--app-label)] hover:text-[var(--app-text)]"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="p-3 overflow-y-auto flex-1">
            {suggestedSkills.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 text-[var(--app-label)]">
                <p className="text-[12px]">No matching suggestions found.</p>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => handleAddSkill(searchQuery)}
                    className="mt-2 text-[11.5px] text-[var(--app-text)] hover:text-[var(--app-text)] underline underline-offset-2"
                  >
                    Add &ldquo;{searchQuery}&rdquo; as custom skill
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {suggestedSkills.map((item: SkillTaxonomyItem) => (
                  <button
                    key={`${item.name}-${item.category}`}
                    type="button"
                    onClick={() => handleAddSkill(item.name, item.category)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--app-border-strong)] bg-[var(--app-nested)] hover:bg-[var(--app-active)] hover:border-[var(--app-border-emph)] text-[11.5px] font-medium text-[var(--app-text)] hover:text-[var(--app-text)] transition-all cursor-pointer"
                  >
                    <Plus className="w-3 h-3 text-[var(--app-label)]" />
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Code,
  Search,
  Plus,
  X,
  Loader2,
  Check,
  AlertCircle,
  FolderTree,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { profileApi } from "@/lib/api";
import {
  searchClientSkills,
  SKILL_CATEGORIES,
  SkillCategory,
  inferCategory,
  SkillTaxonomyItem,
} from "@/lib/skillTaxonomy";
import { buttonCls, primaryBtnCls } from "@/components/settings/controls";

export interface SkillItem {
  id: string;
  name: string;
  category?: string;
  proficiency?: string;
  years_experience?: number;
  is_primary?: boolean;
}

interface SkillsSectionProps {
  skills: SkillItem[];
  onAddSkill: (skill: { name: string; category?: string; proficiency?: string }) => Promise<any>;
  onDeleteSkill: (skillId: string) => Promise<any>;
  isAdding: boolean;
  isDeleting: boolean;
}

export function SkillsSection({
  skills,
  onAddSkill,
  onDeleteSkill,
  isAdding,
  isDeleting,
}: SkillsSectionProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [serverSuggestions, setServerSuggestions] = useState<SkillTaxonomyItem[]>([]);
  const [isSearchingServer, setIsSearchingServer] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Existing normalized skill names set for fast duplicate checks
  const existingSkillNames = useMemo(() => {
    return new Set(skills.map((s) => s.name.trim().toLowerCase()));
  }, [skills]);

  // Client suggestions computed immediately for zero latency
  const clientSuggestions = useMemo(() => {
    // Empty box: browse the whole catalogue. Typing: the best 60 matches.
    return searchClientSkills(query, undefined, query.trim() ? 60 : Number.POSITIVE_INFINITY);
  }, [query]);

  // Combine client and server suggestions
  const suggestions = useMemo(() => {
    const list: SkillTaxonomyItem[] = [];
    const seen = new Set<string>();

    for (const item of clientSuggestions) {
      const key = item.name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(item);
      }
    }

    for (const item of serverSuggestions) {
      const key = item.name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(item);
      }
    }

    return list;
  }, [clientSuggestions, serverSuggestions]);

  // Debounced server search fallback
  useEffect(() => {
    if (!query.trim()) {
      setServerSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsSearchingServer(true);
        const res = await profileApi.suggestSkills(query.trim());
        if (Array.isArray(res.data)) {
          setServerSuggestions(res.data);
        }
      } catch {
        // Silently fall back to client taxonomy
      } finally {
        setIsSearchingServer(false);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [query]);

  // Reset dropdown cursor when suggestions change
  useEffect(() => {
    setCursor(0);
  }, [suggestions]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectSkill = async (item: SkillTaxonomyItem) => {
    const normalizedName = item.name.trim();
    if (existingSkillNames.has(normalizedName.toLowerCase())) {
      toast.info(`"${normalizedName}" is already in your skills.`);
      setQuery("");
      setIsOpen(false);
      return;
    }

    try {
      await onAddSkill({
        name: normalizedName,
        category: item.category || inferCategory(normalizedName),
        proficiency: "intermediate",
      });
      toast.success(`Added skill: ${normalizedName}`);
      setQuery("");
      setIsOpen(false);
      inputRef.current?.focus();
    } catch {
      toast.error(`Failed to add ${normalizedName}`);
    }
  };

  const handleAddCustomSkill = async (customName: string) => {
    const normalized = customName.trim();
    if (!normalized) return;

    if (existingSkillNames.has(normalized.toLowerCase())) {
      toast.info(`"${normalized}" is already in your skills.`);
      setQuery("");
      setIsOpen(false);
      return;
    }

    try {
      const category = inferCategory(normalized);
      await onAddSkill({
        name: normalized,
        category,
        proficiency: "intermediate",
      });
      toast.success(`Added custom skill: ${normalized}`);
      setQuery("");
      setIsOpen(false);
      inputRef.current?.focus();
    } catch {
      toast.error(`Failed to add ${normalized}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setIsOpen(true);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((prev) => (suggestions.length > 0 ? (prev + 1) % suggestions.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((prev) =>
        suggestions.length > 0 ? (prev - 1 + suggestions.length) % suggestions.length : 0
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (isOpen && suggestions.length > 0 && cursor >= 0 && cursor < suggestions.length) {
        handleSelectSkill(suggestions[cursor]);
      } else if (query.trim()) {
        handleAddCustomSkill(query.trim());
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  // Group skills by category. Stored categories outside the taxonomy (e.g. "tool")
  // fall back to the name-based guess so every skill lands in a real group.
  const groupedSkills = useMemo(() => {
    // A stored "Other" is often just "unknown at import time": look the skill up again before trusting it.
    const known = new Map(
      SKILL_CATEGORIES.filter((c) => c !== "Other").map((c) => [c.toLowerCase(), c as string])
    );
    const groups = new Map<string, SkillItem[]>();
    for (const s of skills) {
      // The catalogue decides first (it knows newer groups such as "LLM & Agentic AI"); the saved label is the fallback.
      const inferred = inferCategory(s.name);
      const cat = inferred !== "Other" ? inferred : known.get((s.category || "").toLowerCase()) ?? "Other";
      groups.set(cat, [...(groups.get(cat) ?? []), s]);
    }
    const order = [...SKILL_CATEGORIES] as string[];
    return [...groups.entries()]
      .map(([cat, list]) => [cat, [...list].sort((x, y) => x.name.localeCompare(y.name))] as const)
      .sort((x, y) => order.indexOf(x[0]) - order.indexOf(y[0]));
  }, [skills]);

  return (
    <section className="overflow-hidden rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
      <header className="flex items-center justify-between gap-4 border-b border-[var(--app-border)] bg-[var(--app-nested)]/40 px-5 py-3.5">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-[14px] font-semibold tracking-tight text-[var(--app-text)]">
            Skills
            <span className="rounded-full border border-[var(--app-border)] px-1.5 text-[11px] font-medium tabular-nums text-[var(--app-text-dim)]">{skills.length}</span>
          </h3>
          <p className="mt-0.5 text-[12px] text-[var(--app-text-dim)]">Used to match you with jobs and tailor your resume.</p>
        </div>
      </header>

      {/* Search / add */}
      <div className="border-b border-[var(--app-border)] px-5 py-4">
        <div className="relative w-full max-w-xl">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-500" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder="Add a skill, e.g. Python, React, PostgreSQL"
              autoComplete="off"
              className="h-9 w-full rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset,transparent)] pl-10 pr-24 text-[13px] text-[var(--app-text)] placeholder:text-zinc-500 focus:border-[var(--app-border-emph,#a1a1aa)] focus:outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="absolute right-12 text-zinc-500 hover:text-white"
                title="Clear"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (query.trim()) handleAddCustomSkill(query.trim());
              }}
              disabled={!query.trim() || isAdding}
              className="absolute right-1.5 inline-flex h-7 items-center justify-center rounded-md bg-[var(--app-nested)] border border-[var(--app-border-strong)] px-2.5 text-[11.5px] font-medium text-white hover:border-[var(--app-border-emph,#a1a1aa)] disabled:opacity-40 transition-colors"
            >
              {isAdding ? <Loader2 className="h-3 w-3 animate-spin" /> : "Add"}
            </button>
          </div>

          {/* Autocomplete Dropdown */}
          {isOpen && (
            <div
              ref={dropdownRef}
              className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 max-h-72 overflow-y-auto rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-menu)] shadow-lg"
            >
              {suggestions.length > 0 ? (
                <div className="py-1 divide-y divide-[var(--app-border-strong)]/40">
                  <div className="sticky top-0 z-10 bg-[var(--app-menu)] px-3.5 py-1.5 text-[11px] text-[var(--app-text-dim)]">
                    {query.trim()
                      ? `${suggestions.length}${suggestions.length >= 60 ? "+" : ""} matching skills`
                      : `All ${suggestions.length.toLocaleString("en-IN")} skills · type to filter`}
                  </div>
                  {suggestions.map((item, idx) => {
                    const isAlreadyAdded = existingSkillNames.has(item.name.toLowerCase());
                    const isSelected = idx === cursor;
                    return (
                      <button
                        key={`${item.name}-${idx}`}
                        type="button"
                        onClick={() => handleSelectSkill(item)}
                        onMouseEnter={() => setCursor(idx)}
                        disabled={isAlreadyAdded || isAdding}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left text-[12.5px] transition-colors",
                          isSelected ? "bg-[var(--app-active)]" : "hover:bg-[var(--app-nested)]",
                          isAlreadyAdded && "opacity-50 cursor-not-allowed bg-[var(--app-nested)]/40"
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={cn(
                              "font-medium truncate",
                              isSelected ? "text-white" : "text-zinc-200"
                            )}
                          >
                            {item.name}
                          </span>
                          {isAlreadyAdded && (
                            <span className="inline-flex items-center gap-0.5 text-[10.5px] text-emerald-400">
                              <Check className="h-3 w-3" /> Added
                            </span>
                          )}
                        </div>
                        <span className="shrink-0 rounded bg-[var(--app-nested)] border border-[var(--app-border-strong)] px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                          {item.category}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : query.trim() ? (
                <div className="p-3 text-center">
                  <p className="text-[12px] text-zinc-400 mb-2">
                    No predefined skills found for &ldquo;{query.trim()}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleAddCustomSkill(query.trim())}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[var(--app-nested)] border border-[var(--app-border-strong)] px-3 py-1.5 text-[12px] font-medium text-white hover:border-[var(--app-border-emph,#a1a1aa)] transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add &ldquo;{query.trim()}&rdquo; as custom skill</span>
                  </button>
                </div>
              ) : (
                <div className="p-3 text-center text-[12px] text-zinc-500">
                  Type to search standard tech skills...
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Skills grouped by category */}
      {groupedSkills.length > 0 ? (
        <dl>
          {groupedSkills.map(([cat, list]) => (
            <div
              key={cat}
              className="grid grid-cols-1 gap-2 border-b border-dashed border-[var(--app-border)] px-5 py-3.5 last:border-b-0 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-6"
            >
              <dt className="pt-1 text-[13px] text-[var(--app-text-dim)]">
                {cat} <span className="tabular-nums opacity-70">· {list.length}</span>
              </dt>
              <dd className="flex flex-wrap gap-1.5">
                {list.map((sk) => (
                  <span
                    key={sk.id}
                    className="group inline-flex h-7 items-center gap-1 rounded-md border border-[var(--app-border)] bg-[var(--app-nested)]/60 pl-2.5 pr-1 text-[12.5px] text-[var(--app-text)]"
                  >
                    {sk.name}
                    <button
                      type="button"
                      onClick={() => onDeleteSkill(sk.id)}
                      disabled={isDeleting}
                      className="inline-flex h-5 w-5 items-center justify-center rounded text-[var(--app-text-dim)] opacity-60 transition hover:bg-red-500/10 hover:text-red-400 hover:opacity-100 group-hover:opacity-100 disabled:opacity-30"
                      title={`Remove ${sk.name}`}
                      aria-label={`Remove ${sk.name}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="px-5 py-10 text-center text-[13px] text-[var(--app-text-dim)]">
          No skills yet. Add languages, frameworks and tools above.
        </p>
      )}
    </section>
  );
}

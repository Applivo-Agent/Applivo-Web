/**
 * frontend/lib/skillTaxonomy.ts
 * Curated skill catalogue (./skill-taxonomy.json) for instant client autocomplete.
 */

import taxonomyData from "./skill-taxonomy.json" with { type: "json" };

export interface SkillTaxonomyItem {
  name: string;
  category: string;
}

export const SKILL_CATEGORIES = [
  "Programming Languages",
  "Frontend",
  "Backend",
  "Mobile",
  "Databases",
  "Data Engineering",
  "AI / Machine Learning",
  "LLM & Agentic AI",
  "Frameworks and Libraries",
  "Cloud and DevOps",
  "Security",
  "Testing",
  "Tools and Platforms",
  "Design",
  "Soft & Business Skills",
  "Other",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

// One catalogue shared with the backend (app/data/skill_taxonomy.json is an exact copy; a test keeps them equal).
export const SKILL_TAXONOMY: Record<string, string[]> = taxonomyData;

const PRIMARY_SKILL_PRIORITY: Record<string, number> = {
  python: 1,
  pytorch: 2,
  pytest: 3,
  pyspark: 4,
  react: 1,
  "react native": 2,
  "react query": 3,
  postgresql: 1,
  postman: 2,
  typescript: 1,
  javascript: 2,
  docker: 1,
  aws: 1,
  fastapi: 1,
  "node.js": 1,
  git: 1,
  sql: 1,
};

// Flatten once for fast lookups
const ALL_SKILL_ITEMS: SkillTaxonomyItem[] = [];
const seen = new Set<string>();

for (const [category, skills] of Object.entries(SKILL_TAXONOMY)) {
  for (const s of skills) {
    const key = s.trim().toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      ALL_SKILL_ITEMS.push({ name: s.trim(), category });
    }
  }
}

const SYNONYMS: Record<string, string[]> = {
  ai: ["artificial intelligence", "generative ai", "deep learning"],
  "artificial intelligence": ["machine learning", "deep learning", "generative ai"],
  ml: ["machine learning", "mlops"],
  "machine learning": ["artificial intelligence", "deep learning"],
  py: ["python", "pytorch", "pytest", "pyspark"],
  js: ["javascript"],
  ts: ["typescript"],
  k8s: ["kubernetes"],
  postgres: ["postgresql"],
  post: ["postgresql", "postman"],
};

export function searchClientSkills(
  query: string,
  category?: string,
  limit = 12
): SkillTaxonomyItem[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return ALL_SKILL_ITEMS.filter((item) => !category || item.category === category).slice(
      0,
      limit
    );
  }

  const exact: SkillTaxonomyItem[] = [];
  const prefix: SkillTaxonomyItem[] = [];
  const wordStart: SkillTaxonomyItem[] = [];
  const substring: SkillTaxonomyItem[] = [];
  const synonymMatches: SkillTaxonomyItem[] = [];

  const expanded = SYNONYMS[q] || [];

  for (const item of ALL_SKILL_ITEMS) {
    if (category && item.category !== category) continue;

    const lower = item.name.toLowerCase();
    if (lower === q) {
      exact.push(item);
    } else if (lower.startsWith(q)) {
      prefix.push(item);
    } else if (new RegExp(`\\b${escapeRegExp(q)}`, "i").test(lower)) {
      wordStart.push(item);
    } else if (lower.includes(q)) {
      substring.push(item);
    } else if (expanded.some((syn) => lower.includes(syn) || syn.includes(lower))) {
      synonymMatches.push(item);
    }
  }

  const sorter = (a: SkillTaxonomyItem, b: SkillTaxonomyItem) => {
    const pA = PRIMARY_SKILL_PRIORITY[a.name.toLowerCase()] ?? 99;
    const pB = PRIMARY_SKILL_PRIORITY[b.name.toLowerCase()] ?? 99;
    if (pA !== pB) return pA - pB;
    if (a.name.length !== b.name.length) return a.name.length - b.name.length;
    return a.name.localeCompare(b.name);
  };

  prefix.sort(sorter);
  wordStart.sort(sorter);
  substring.sort(sorter);
  synonymMatches.sort(sorter);

  return [...exact, ...prefix, ...wordStart, ...substring, ...synonymMatches].slice(0, limit);
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const BY_NAME = new Map(ALL_SKILL_ITEMS.map((i) => [i.name.toLowerCase(), i.category]));
const compact = (v: string) => v.toLowerCase().replace(/[^a-z0-9+#]/g, "");
const BY_COMPACT = new Map(ALL_SKILL_ITEMS.map((i) => [compact(i.name), i.category]));
// Longest names first, so "React Native" wins over "React" as a prefix.
const PREFIX_ITEMS = ALL_SKILL_ITEMS.filter((i) => i.name.length >= 3).sort((a, b) => b.name.length - a.name.length);

/**
 * Category for a skill name, tolerant of how people write them:
 * "Python (3+ yrs)" → Python, "Insight Face" → InsightFace, "LangGraph State Graph" → LangGraph.
 */
export function inferCategory(name: string): string {
  const lower = name.trim().toLowerCase();
  const exact = BY_NAME.get(lower);
  if (exact) return exact;
  const bare = lower.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
  const byBare = BY_NAME.get(bare) ?? BY_COMPACT.get(compact(bare));
  if (byBare) return byBare;
  for (const item of PREFIX_ITEMS) {
    const n = item.name.toLowerCase();
    if (bare.startsWith(n) && /[\s\-/]/.test(bare.charAt(n.length))) return item.category;
  }
  return "Other";
}


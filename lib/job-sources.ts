// Source filter options for the Jobs page. The list of allowed platforms comes from the BACKEND (`GET /jobs/sources`, computed from the
// user's live plan by the same policy that guards scraping). Nothing here decides access; this only decides what to display.

export interface SourceOption {
  value: string;
  label: string;
}

export interface ApiSource {
  id: string;
  name: string;
  allowed?: boolean;
}

export const ALL_SOURCES_OPTION: SourceOption = { value: "", label: "All sources" };

/** Until the backend answers (or if it fails) show only what every plan includes, so a Starter user never sees a platform they cannot use. */
export const SAFE_FALLBACK: SourceOption[] = [ALL_SOURCES_OPTION, { value: "internshala", label: "Internshala" }];

export function sourceOptions(apiSources: ApiSource[] | undefined | null): SourceOption[] {
  if (!Array.isArray(apiSources) || apiSources.length === 0) return SAFE_FALLBACK;
  const allowed = apiSources.filter((s) => s && s.allowed === true && typeof s.id === "string" && s.id);
  if (allowed.length === 0) return SAFE_FALLBACK;
  return [ALL_SOURCES_OPTION, ...allowed.map((s) => ({ value: s.id, label: s.name || s.id }))];
}

/** A selected source that the plan no longer allows (plan change, stale state) is cleared rather than silently sent to the backend. */
export function sanitizeSelectedSource(selected: string, options: SourceOption[]): string {
  return options.some((o) => o.value === selected) ? selected : "";
}

/** Browser-local display preferences that the app really consumes. Everything else lives on the server. */
export const PREF_24H = "applivo_pref_24h";

export function readBoolPref(key: string, fallback: boolean): boolean {
  try {
    const v = typeof window === "undefined" ? null : window.localStorage.getItem(key);
    return v === null ? fallback : v === "true";
  } catch {
    return fallback;
  }
}

export function writeBoolPref(key: string, value: boolean): void {
  try {
    window.localStorage.setItem(key, String(value));
    window.dispatchEvent(new Event("applivo-pref"));
  } catch {
    /* storage unavailable: the preference simply does not persist */
  }
}

const TZ_KEY = "applivo_timezone_cache";

/** Display timezone for dates and times (display only; schedules are not affected). */
export function getDisplayTimezone(): string | undefined {
  try {
    return (typeof window === "undefined" ? null : window.localStorage.getItem(TZ_KEY)) || undefined;
  } catch {
    return undefined;
  }
}

export function applyTimezone(tz?: string): void {
  try {
    if (tz) window.localStorage.setItem(TZ_KEY, tz);
    window.dispatchEvent(new Event("applivo-pref"));
  } catch { /* cache unavailable */ }
}

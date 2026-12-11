/**
 * Single source of truth for the frontend's URLs. Pure functions (no globals), so next.config.ts, the app and the tests
 * all use the same rules.
 *
 *   NEXT_PUBLIC_API_URL   Browser-reachable API origin, WITHOUT "/api" (the client appends it). Empty = same origin
 *                         (production: the site's own /api rewrite to the backend).
 *   NEXT_PUBLIC_SITE_URL  Canonical public site origin (used for share/referral links). Defaults to production.
 *
 * Production builds never fall back to localhost: an empty API URL means "same origin", not "localhost:8000".
 */
export const PRODUCTION_SITE_ORIGIN = "https://applivo.in";
export const LOCAL_API_ORIGIN = "http://localhost:8000";

export function isLocalUrl(value: string): boolean {
  try {
    const h = new URL(value).hostname.toLowerCase();
    return h === "localhost" || h === "127.0.0.1" || h === "[::1]" || h === "::1";
  } catch {
    return false;
  }
}

/** Origin (no trailing slash, no "/api" suffix) from a configured value, or "" for empty/invalid input. */
export function normalizeApiBase(raw: string | undefined | null): string {
  const v = (raw || "").trim().replace(/\/+$/, "");
  if (!v) return "";
  return v.replace(/\/api$/i, "");        // an "/api" suffix would produce /api/api/... because the client appends it
}

export function resolveApiBase(env: { NEXT_PUBLIC_API_URL?: string; NODE_ENV?: string }): string {
  const configured = normalizeApiBase(env.NEXT_PUBLIC_API_URL);
  if (configured) return configured;
  return env.NODE_ENV === "production" ? "" : LOCAL_API_ORIGIN;
}

export function resolveSiteUrl(env: { NEXT_PUBLIC_SITE_URL?: string }, browserOrigin?: string): string {
  const configured = (env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
  if (configured && !isLocalUrl(configured)) return configured;
  // Local development shares the browser's own origin; anywhere else the configured or production origin is used.
  if (browserOrigin && isLocalUrl(browserOrigin)) return browserOrigin;
  return configured || PRODUCTION_SITE_ORIGIN;
}

/** Join an origin and a path with exactly one slash. */
export function joinUrl(base: string, path: string): string {
  return `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

/** A URL the backend handed us for a full-page navigation (provider consent, payment link): https, or http on loopback. */
export function safeExternalUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 4000) return null;
  let u: URL;
  try {
    u = new URL(value);
  } catch {
    return null;
  }
  if (u.username || u.password) return null;
  if (u.protocol === "https:") return u.toString();
  if (u.protocol === "http:" && isLocalUrl(value)) return u.toString();
  return null;
}

/** Problems with an effective build environment. Empty list = consistent. Used by next.config.ts at build time. */
export function urlConfigProblems(env: { NEXT_PUBLIC_API_URL?: string; NEXT_PUBLIC_SITE_URL?: string }): string[] {
  const out: string[] = [];
  const api = (env.NEXT_PUBLIC_API_URL || "").trim();
  const site = (env.NEXT_PUBLIC_SITE_URL || "").trim();
  if (api) {
    let u: URL | null = null;
    try { u = new URL(api); } catch { out.push("NEXT_PUBLIC_API_URL is not an absolute URL"); }
    if (u && u.protocol !== "http:" && u.protocol !== "https:") out.push("NEXT_PUBLIC_API_URL must be http(s)");
    if (/\/api\/*$/i.test(api)) out.push("NEXT_PUBLIC_API_URL must not end in /api (the client adds it; this would call /api/api)");
    if (u && (u.search || u.hash)) out.push("NEXT_PUBLIC_API_URL must not contain a query or fragment");
  }
  if (site) {
    let u: URL | null = null;
    try { u = new URL(site); } catch { out.push("NEXT_PUBLIC_SITE_URL is not an absolute URL"); }
    if (u && u.protocol !== "https:" && !isLocalUrl(site)) out.push("NEXT_PUBLIC_SITE_URL must use https");
    if (u && u.pathname !== "/" && u.pathname !== "") out.push("NEXT_PUBLIC_SITE_URL must be an origin without a path");
  }
  // A site declared as a real (non-local) deployment must not point its browser at a local API.
  if (site && !isLocalUrl(site) && api && isLocalUrl(api)) {
    out.push("NEXT_PUBLIC_SITE_URL is a public site but NEXT_PUBLIC_API_URL is a local address");
  }
  return out;
}

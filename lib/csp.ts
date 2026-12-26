import { normalizeApiBase } from "./url-config";

/** Content Security Policy, sent twice from this one definition: as a response header by the Next server
 * (next.config.ts) and as a <meta> tag in the page (app/layout.tsx). The live site is a static export on GitHub Pages,
 * which cannot send headers, so there the tag is the only protection.
 *
 * Everything the site loads from elsewhere is listed here: Google sign-in, Razorpay checkout (script and its payment
 * frames), LinkedIn post embeds on the gallery page, and the API origin. Company logos come from many job sites, so
 * images allow any https source (images can't run code).
 * 'unsafe-inline' scripts: Next.js inlines its bootstrap and JSON-LD without nonces. 'unsafe-eval' only in development
 * (React's dev tooling needs it). */
export function contentSecurityPolicy({ apiUrl, dev, meta = false }: { apiUrl?: string; dev: boolean; meta?: boolean }): string {
  let apiOrigin = "";
  try { apiOrigin = new URL(normalizeApiBase(apiUrl) || "").origin; } catch { /* same-origin API */ }
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://accounts.google.com/gsi/client https://checkout.razorpay.com`,
    "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self' ${apiOrigin} https://accounts.google.com/gsi/ https://api.razorpay.com https://lumberjack.razorpay.com${dev ? " ws: http://localhost:* http://127.0.0.1:*" : ""}`.replace(/\s+/g, " ").trim(),
    "frame-src https://accounts.google.com/gsi/ https://api.razorpay.com https://checkout.razorpay.com https://www.linkedin.com/embed/",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(meta ? [] : ["frame-ancestors 'none'"]),           // browsers ignore it in a <meta> tag and log a warning
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

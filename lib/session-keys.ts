/* The admin console and the user app keep separate sign-ins in the same browser: pages under /admin read and write
 * their own token, so signing in or out of one never touches the other. Everything that stores or sends a token goes
 * through these helpers. */

export type SessionArea = "admin" | "user";

export function areaFor(pathname: string): SessionArea {
  return pathname === "/admin" || pathname.startsWith("/admin/") ? "admin" : "user";
}

export function currentArea(): SessionArea {
  return typeof window === "undefined" ? "user" : areaFor(window.location.pathname);
}

export function tokenKey(area: SessionArea = currentArea()): string {
  return area === "admin" ? "applivo_admin_token" : "applivo_token";
}

/** The refresh token that renews the access token (which lasts an hour). It used to be thrown away, so every
 * session ended after an hour. */
export function refreshKey(area: SessionArea = currentArea()): string {
  return area === "admin" ? "applivo_admin_refresh" : "applivo_refresh";
}

export function userKey(area: SessionArea = currentArea()): string {
  return area === "admin" ? "applivo_admin_user" : "applivo_user";
}

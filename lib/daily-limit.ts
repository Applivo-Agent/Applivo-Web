import type { QuotaStatus } from "./subscription";

/** "tomorrow at 5:30 AM": the day starts again at 00:00 UTC, which is a different hour for every visitor. */
export function resetText(iso?: string | null, now = new Date()): string {
  const at = iso ? new Date(iso) : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  const time = at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  return `${at.toDateString() === now.toDateString() ? "today" : "tomorrow"} at ${time}`;
}

/** What to say when today's applications are used up, or null while some are left. */
export function limitMessage(quota: QuotaStatus | null | undefined, now = new Date()): string | null {
  if (!quota || quota.allowed || !(quota.limit > 0) || quota.remaining > 0) return null;
  return `Daily limit reached: ${quota.used} of ${quota.limit} applications sent today. You can start again ${resetText(quota.resets_at, now)}.`;
}

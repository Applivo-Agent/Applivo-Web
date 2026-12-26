export type ApplicationTotals = Partial<Record<
  "total" | "queued" | "applying" | "pending_approval" | "applied" | "viewed" | "shortlisted" | "interviews" | "offers" | "rejected" | "failed" | "skipped", number>>;

/** How many applications belong in each board column, from the server's totals (the same grouping as the board itself). */
export function kanbanTotals(s?: ApplicationTotals | null): Record<string, number> | undefined {
  if (!s || s.total == null) return undefined;
  const n = (k: keyof ApplicationTotals) => s[k] ?? 0;
  const out: Record<string, number> = {
    pending_approval: n("pending_approval"), queued: n("queued"), applying: n("applying"), applied: n("applied") + n("viewed") + n("shortlisted"),
    interview: n("interviews"), offer: n("offers"), failed: n("failed") + n("skipped"),
  };
  // The server does not list withdrawn ones on their own: they are what is left, and share the column with the rejected.
  out.rejected = Math.max(n("rejected"), s.total - Object.values(out).reduce((a, b) => a + b, 0));
  return out;
}

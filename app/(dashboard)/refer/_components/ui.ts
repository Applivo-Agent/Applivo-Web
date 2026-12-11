// Shared styles for the Refer & Earn page: open panels with big headings (no header bars), one violet accent.
export const PANEL =
  "rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)]";
export const H2 = "text-[15px] font-semibold text-[var(--app-text)]";
export const SECTION_TITLE = "text-[15px] font-semibold text-[var(--app-text)]";
export const SUB = "text-[13px] text-[var(--app-text-dim)]";

// Violet accent, tuned for each theme
export const ACCENT_TEXT = "text-[#a99bff] [html.light_&]:text-[#5b47e0]";
// The light theme remaps text-white to dark ink, so violet buttons set their label colour inline with this.
export const ACCENT_BTN_STYLE = { color: "#ffffff" } as const;
export const ACCENT_BTN =
  "inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#5b47e0] px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#4c3ac9] disabled:cursor-not-allowed disabled:opacity-50";

export const BTN =
  "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-card)] px-3.5 text-[13px] font-medium text-[var(--app-text)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-[var(--app-nested)] disabled:cursor-not-allowed disabled:opacity-50";
export const INPUT =
  "h-9 w-full rounded-lg border border-[var(--app-border)] bg-[var(--app-bg)] px-3 text-[13px] text-[var(--app-text)] outline-none placeholder:text-[var(--app-text-dim)] focus:border-[var(--app-border-strong)]";
export const LABEL = "text-[12px] font-medium text-[var(--app-text-dim)]";

export const inr = (n?: number | null) => `₹${Math.round(n ?? 0).toLocaleString("en-IN")}`;

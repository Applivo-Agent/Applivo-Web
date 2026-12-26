"use client";

/* Shared building blocks for the Settings Center. Every save in the center goes through useSaver, so a control is always in
 * one of four visible states: idle, saving, saved, failed (with the server's reason). Nothing is saved silently. */

import { useCallback, useRef, useState, type ReactNode, useId } from "react";
import { AlertCircle, Check, Info, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { suggest } from "@/lib/job-titles";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export type SaveState = "idle" | "saving" | "saved" | "error";

export function errorMessage(e: unknown, fallback = "Something went wrong. Try again."): string {
  const d = (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
  if (typeof d === "string") return d;
  if (d && typeof d === "object" && "message" in d && typeof (d as { message: unknown }).message === "string") return (d as { message: string }).message;
  if (Array.isArray(d) && d[0]?.msg) return String(d[0].msg);
  return fallback;
}

/** run(fn) tracks one async save. The caller keeps the real value in its own state, so a failure leaves the UI showing what is
 *  really stored, never an optimistic guess. */
export function useSaver() {
  const [state, setState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const run = useCallback(async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    if (timer.current) clearTimeout(timer.current);
    setState("saving"); setError(null);
    try {
      const out = await fn();
      setState("saved");
      timer.current = setTimeout(() => setState("idle"), 2500);
      return out;
    } catch (e) {
      setError(errorMessage(e)); setState("error");
      return undefined;
    }
  }, []);
  return { state, error, run, busy: state === "saving" };
}

export function SaveHint({ state, error }: { state: SaveState; error?: string | null }) {
  if (state === "idle") return null;
  return (
    <span role="status" className={cn("inline-flex items-center gap-1.5 text-[12px]", state === "error" ? "text-[var(--status-danger,#f87171)]" : state === "saved" ? "text-[var(--status-success,#34d399)]" : "text-zinc-400")}>
      {state === "saving" && <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving…</>}
      {state === "saved" && <><Check className="h-3.5 w-3.5" /> Saved</>}
      {state === "error" && <><AlertCircle className="h-3.5 w-3.5" /> {error || "Could not save"}</>}
    </span>
  );
}

export function PageHeading({ title, description, right }: { title: string; description: string; right?: ReactNode }) {
  return (
    <div className="mb-8 flex items-start justify-between gap-4 border-b border-[var(--app-border)] pb-6">
      <div className="min-w-0">
        <h2 className="text-[20px] font-semibold tracking-tight text-white">{title}</h2>
        <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-zinc-500">{description}</p>
      </div>
      {right}
    </div>
  );
}

export function Note({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" }) {
  return (
    <div className={cn("flex gap-2.5 rounded-lg border px-3.5 py-3 text-[13px] leading-relaxed", tone === "warn" ? "border-[var(--status-warning,#fbbf24)]/30 text-zinc-200" : "border-[var(--app-border-strong)] text-zinc-300")}>
      <Info className={cn("mt-0.5 h-4 w-4 shrink-0", tone === "warn" ? "text-[var(--status-warning,#fbbf24)]" : "text-zinc-400")} aria-hidden />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** For capabilities the product does not have. Says so, and says why, instead of showing a control that does nothing. */
export function Unavailable({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-[var(--app-border-strong)] px-3.5 py-3">
      <p className="text-[13px] font-medium text-zinc-200">{title} <span className="ml-1.5 rounded bg-white/[0.06] px-1.5 py-0.5 text-[10.5px] font-medium uppercase tracking-wide text-zinc-400">Not available</span></p>
      <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">{children}</p>
    </div>
  );
}

export function StatusDot({ tone, label }: { tone: "ok" | "warn" | "bad" | "idle"; label: string }) {
  const color = { ok: "bg-[var(--status-success,#34d399)]", warn: "bg-[var(--status-warning,#fbbf24)]", bad: "bg-[var(--status-danger,#f87171)]", idle: "bg-zinc-500" }[tone];
  return <span className="inline-flex items-center gap-1.5 text-[12.5px] text-zinc-200"><span className={cn("h-2 w-2 rounded-full", color)} aria-hidden />{label}</span>;
}

export const inputCls =
  "h-9 w-full max-w-[320px] rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset,transparent)] px-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-[var(--app-border-emph,#a1a1aa)] focus:outline-none transition-colors";
export const buttonCls =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] px-3 text-[12.5px] font-medium text-zinc-100 hover:border-[var(--app-border-emph,#a1a1aa)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
export const primaryBtnCls =
  "btn-solid inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-3.5 text-[12.5px] font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
export const dangerBtnCls =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[var(--status-danger,#f87171)]/40 px-3 text-[12.5px] font-medium text-[var(--status-danger,#f87171)] hover:bg-[var(--status-danger,#f87171)]/10 transition-colors disabled:opacity-50";

/** Consequential actions always pass through this: what will happen, then an explicit button. */
export function ConfirmDialog({
  open, onOpenChange, title, description, confirmLabel, destructive, busy, onConfirm,
}: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description: ReactNode; confirmLabel: string;
  destructive?: boolean; busy?: boolean; onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-2">
          <button type="button" className={buttonCls} onClick={() => onOpenChange(false)} disabled={busy}>Cancel</button>
          <button type="button" className={destructive ? dangerBtnCls : primaryBtnCls} onClick={onConfirm} disabled={busy}>
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} {confirmLabel}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Tag input for list fields (roles, locations, companies): Enter or comma adds, Backspace on empty removes the last. */
export function TagInput({ value, onChange, placeholder, label, max = 30, suggestions }: { value: string[]; onChange: (v: string[]) => void; placeholder: string; label: string; max?: number; suggestions?: readonly string[] }) {
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);                 // the suggestion the arrow keys are on
  const listId = useId();
  const offers = suggestions && open ? suggest(suggestions, draft, value) : [];
  const add = (raw: string) => {
    const t = raw.trim().replace(/\s+/g, " ");
    if (!t || t.length > 80 || value.length >= max || value.some((v) => v.toLowerCase() === t.toLowerCase())) { setDraft(""); return; }
    onChange([...value, t]); setDraft(""); setAt(-1);
  };
  return (
    <div className="relative w-full max-w-[420px]">
      <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset,transparent)] px-2 py-1.5 focus-within:border-[var(--app-border-emph,#a1a1aa)]">
        {value.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-md bg-white/[0.08] px-2 py-0.5 text-[12.5px] text-zinc-100">
            {v}
            <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((x) => x !== v))} className="text-zinc-400 hover:text-white">×</button>
          </span>
        ))}
        <input
          aria-label={label}
          value={draft}
          placeholder={value.length ? "" : placeholder}
          onChange={(e) => { setOpen(true); setAt(-1); if (e.target.value.includes(",")) e.target.value.split(",").forEach(add); else setDraft(e.target.value); }}
          onFocus={() => setOpen(true)}
          {...(suggestions ? { role: "combobox", "aria-expanded": offers.length > 0, "aria-controls": listId, "aria-autocomplete": "list" as const, "aria-activedescendant": at >= 0 ? `${listId}-${at}` : undefined, autoComplete: "off" } : {})}
          onKeyDown={(e) => {
            if (e.key === "Enter") { e.preventDefault(); add(offers[at] ?? draft); }
            else if (offers.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); setAt((i) => (e.key === "ArrowDown" ? (i + 1) % offers.length : i <= 0 ? offers.length - 1 : i - 1)); }
            else if (e.key === "Escape") { setOpen(false); setAt(-1); }
            else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => { setOpen(false); if (draft) add(draft); }}
          className="min-w-[120px] flex-1 bg-transparent px-1 text-[13px] text-white outline-none placeholder:text-zinc-500"
        />
      </div>
      {offers.length > 0 && (
        <ul id={listId} role="listbox" aria-label={`${label}: suggestions`} className="absolute left-0 right-0 top-full z-30 mt-1 max-h-60 overflow-y-auto rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-card)] p-1 shadow-xl">
          {offers.map((t, i) => (
            <li key={t} id={`${listId}-${i}`} role="option" aria-selected={i === at}
              onMouseDown={(e) => { e.preventDefault(); add(t); }}          // before the field loses focus
              className={cn("cursor-pointer rounded-md px-2.5 py-1.5 text-[13px] text-[var(--app-text)] hover:bg-[var(--app-nested)]", i === at && "bg-[var(--app-nested)]")}>
              {t}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Save a Blob the API returned as a file the user downloads. */
export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

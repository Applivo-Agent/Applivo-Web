"use client";

import { modalCard, modalOverlay } from "@/components/ui/dialog";
import { primaryBtn, quietBtn } from "@/components/integrations/connection-dialog";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Loader2, Send, X } from "lucide-react";
import { toast } from "sonner";
import { useExtension } from "@/lib/extension";
import { extApi } from "@/lib/api";
import type { QueueItem } from "@/lib/extension-bridge";

const PRESELECT = 30;

const ERRORS: Record<string, string> = {
  already_running: "A run is already in progress.",
  fast_running: "Fast mode is running in an Internshala tab. Stop it there first, then try again.",
  queue_empty: "Nothing in the queue to apply to. Press Queue first.",
  run_cancelled: "This run was stopped.",
  subscription_required: "An active plan is required to run applications.",
  quota_exhausted: "Daily limit reached. Applications already being sent count too.",
  http_429: "Applivo is busy. Wait a minute and try again.",
  http_401: "The extension was disconnected. Reconnect it on the Connect page.",
  http_403: "The extension was disconnected. Reconnect it on the Connect page.",
  no_response: "The extension didn't respond. Reload this page and try again.",
  server_not_configured: "The extension isn't connected to your account yet.",
};

/** Confirmation step before the extension starts applying in the background. */
export function DeployDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { getQueue, startRun } = useExtension();
  const [items, setItems] = useState<QueueItem[] | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  // Pressing Apply is the authorization for THIS run; it is recorded server-side with the run (mode, time), and the
  // server (not this page) later decides whether each submit may happen.

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setItems(null);
    setError(null);
    void getQueue().then((r) => {
      if (cancelled) return;
      if (!r.ok) { setError(ERRORS[r.error ?? ""] ?? `Couldn't load the queue (${r.error}).`); setItems([]); return; }
      const list = r.items ?? [];
      setItems(list);
      // Preselect only the first few: one click must never apply to dozens of jobs.
      setPicked(new Set(list.slice(0, PRESELECT).map((i) => i.application_id)));
    });
    return () => { cancelled = true; };
  }, [open, getQueue]);

  if (!open) return null;

  const toggle = (id: string) =>
    setPicked((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const start = async () => {
    setStarting(true);
    let runId: string;
    try {
      const { data } = await extApi.createRun({ application_ids: Array.from(picked), mode: "auto_submit", acknowledge_auto_submit: true });
      runId = data.id;
    } catch (err) {
      setStarting(false);
      const e = err as { response?: { status?: number; data?: { detail?: { code?: string; message?: string } } } };
      const d = e.response?.data?.detail;
      if (e.response?.status === 402) { window.location.assign("/subscription?return_to=" + encodeURIComponent("/dashboard")); return; }
      toast.error(d?.message ?? "Could not start the run.");
      return;
    }
    const res = await startRun(runId);
    setStarting(false);
    if (res.ok) {
      // No message here: the extension's own window opens now and says what will happen. A toast would only sit blurred behind it.
      onClose();
    } else {
      void extApi.cancelRun(runId).catch(() => { });          // never leave an authorized run behind that nothing is executing
      toast.error(ERRORS[res.error ?? ""] ?? `Could not start (${res.error}).`);
    }
  };

  const n = picked.size;
  return (
    <div className={modalOverlay} onClick={onClose}>
      <div
        className={cn(modalCard, "max-w-[440px]")}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Start applying"
      >
        <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-4">
          <div>
            <h3 className="text-[15px] font-semibold leading-5 tracking-tight">Start applying</h3>
            <p className="mt-1 text-[12.5px] leading-[18px] text-[var(--app-text-dim)]">
              Choose the jobs. Applivo fills and sends them one by one in a background tab.
            </p>
          </div>
          <button onClick={onClose} aria-label="Close" className="-mr-2 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--app-text-dim)] hover:bg-[var(--app-nested)] hover:text-[var(--app-text)]"><X className="h-4 w-4" /></button>
        </div>

        <div className="mx-5 max-h-[38vh] overflow-y-auto rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] px-3">
          {items === null && (
            <div className="flex items-center gap-2 py-6 text-[13px] text-[var(--app-text-dim)]"><Loader2 className="h-4 w-4 animate-spin" /> Loading your queue…</div>
          )}
          {items !== null && items.length === 0 && (
            <p className="py-6 text-[13px] text-[var(--app-text-dim)]">{error ?? "Nothing is queued yet. Press Queue on the dashboard first."}</p>
          )}
          {items?.map((it) => (
            <label key={it.application_id} className="flex cursor-pointer items-center gap-3 border-b border-[var(--app-border-strong)] py-2 last:border-0">
              <input
                type="checkbox"
                checked={picked.has(it.application_id)}
                onChange={() => toggle(it.application_id)}
                className="h-3.5 w-3.5 shrink-0 accent-[var(--app-text)]"
              />
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] leading-[18px] text-[var(--app-text)]">{it.title}</span>
                <span className="block truncate text-[11.5px] leading-4 text-[var(--app-text-dim)]">{it.company}</span>
              </span>
            </label>
          ))}
        </div>

        <p className="px-5 pt-3 text-[12px] leading-[18px] text-[var(--app-text-dim)]">
          Pressing Apply lets Applivo submit these for you, this time only. A job that needs an answer only you know is skipped.
          Keep Chrome open; you can stop at any time.
        </p>

        <div className="flex items-center justify-between gap-3 px-5 pb-4 pt-3">
          <p className="text-[12px] text-[var(--app-text-dim)]">{items?.length ? `${n} of ${items.length} selected` : ""}</p>
          <div className="flex shrink-0 gap-2">
            <button onClick={onClose} className={quietBtn}>Cancel</button>
            <button
              onClick={start}
              disabled={n === 0 || starting}
              className={cn(primaryBtn, "whitespace-nowrap")}
            >
              {starting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Apply to {n} job{n === 1 ? "" : "s"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

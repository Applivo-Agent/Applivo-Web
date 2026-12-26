"use client";
import React, { useEffect, useState } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void> | void;
  title: string;
  description: string;
  confirmLabel?: string;
  requireReason?: boolean;
  reasonPlaceholder?: string;
  destructive?: boolean;
  confirmationWord?: string; // e.g. "PURGE"
  children?: React.ReactNode; // extra detail shown under the description
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  requireReason = false,
  reasonPlaceholder = "Reason for this action (recorded in audit log)…",
  destructive = false,
  confirmationWord,
  children,
}: ConfirmDialogProps) {
  const [reason, setReason] = useState("");
  const [typedWord, setTypedWord] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setReason("");
      setTypedWord("");
      setLoading(false);
    }
  }, [open]);

  if (!open) return null;

  const canSubmit =
    (!requireReason || reason.trim().length > 0) &&
    (!confirmationWord || typedWord.trim() === confirmationWord) &&
    !loading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    try {
      await onConfirm(reason.trim());
      onClose();
    } catch {
      // error handled by caller toast
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 !m-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-[var(--app-card)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] shadow-2xl p-5 space-y-3 animate-in zoom-in-95 duration-150"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {destructive && (
              <div className="w-7 h-7 rounded-md bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
            )}
            <h3 className="text-[13px] font-semibold leading-5 text-[var(--app-text)]">
              {title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 flex items-center justify-center rounded-md text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-[12px] leading-[18px] text-[var(--app-text-dim)]">
          {description}
        </p>
        {children}

        <form onSubmit={handleSubmit} className="space-y-3 pt-0.5">
          {confirmationWord && (
            <div className="space-y-1">
              <label className="text-[11px] font-normal text-zinc-400">
                Type <span className="tabular-nums text-white font-medium">{confirmationWord}</span> to confirm:
              </label>
              <input
                type="text"
                value={typedWord}
                onChange={(e) => setTypedWord(e.target.value)}
                placeholder={confirmationWord}
                className="w-full h-8 rounded-md bg-[var(--app-nested,#18181b)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] px-3 text-[12px] text-white outline-none focus:border-zinc-400 tabular-nums"
                required
              />
            </div>
          )}

          {requireReason && (
            <div className="space-y-1">
              <label className="text-[11px] font-normal text-zinc-400">
                Audit Reason <span className="text-rose-400">*</span>
              </label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={reasonPlaceholder}
                className="w-full rounded-md bg-[var(--app-nested,#18181b)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] p-2.5 text-[12px] text-white outline-none focus:border-zinc-400 resize-none"
                required
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="h-8 px-3 rounded-md text-[11px] font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-md text-[11px] font-medium text-white transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed",
                destructive
                  ? "bg-rose-600 hover:bg-rose-500"
                  : "bg-white text-black hover:bg-zinc-200"
              )}
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

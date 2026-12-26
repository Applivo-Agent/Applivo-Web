"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Loader2, ToggleLeft, ToggleRight } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { StatusChip } from "./ui/status-chip";
import { ConfirmDialog } from "./ui/confirm-dialog";

interface Flag {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
  default: boolean;
  overridden: boolean;
  enforced: boolean;
  enforced_at: string[];
  reason: string | null;
  updated_by: string | null;
  updated_at: string | null;
}

export function FeatureFlags() {
  const qc = useQueryClient();
  const [activeToggle, setActiveToggle] = useState<Flag | null>(null);

  const q = useQuery({
    queryKey: ["admin-features"],
    queryFn: () => api.get<Flag[]>("/admin/features").then((r) => r.data),
  });

  const toggle = useMutation({
    mutationFn: (v: { key: string; enabled: boolean; reason: string }) =>
      api.put(`/admin/features/${v.key}`, { enabled: v.enabled, reason: v.reason }),
    onSuccess: () => {
      toast.success("Feature flag updated");
      qc.invalidateQueries({ queryKey: ["admin-features"] });
      qc.invalidateQueries({ queryKey: ["maintenance-status"] });
    },
    onError: (e) => toast.error(getErrorMessage(e, "Could not update flag")),
  });

  const handleToggleConfirm = async (reason: string) => {
    if (!activeToggle) return;
    await toggle.mutateAsync({
      key: activeToggle.key,
      enabled: !activeToggle.enabled,
      reason,
    });
  };

  if (q.isLoading) {
    return (
      <div className="py-20 text-center text-zinc-500">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-zinc-500" />
        <p className="text-[12px]">Reading platform feature flags...</p>
      </div>
    );
  }

  if (q.isError || !q.data) {
    return (
      <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[12px]">
        {getErrorMessage(q.error, "Failed to load feature flags")}
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      <div>
        <h1 className="text-[16px] font-semibold leading-6 tracking-tight text-white">Feature Flags &amp; Toggles</h1>
        <p className="mt-0.5 text-[12px] text-zinc-400">
          Dynamic runtime toggles. Only flags enforced by application code can be modified.
        </p>
      </div>

      {q.data.find((f) => f.key === "maintenance")?.enabled && (
        <div role="status" className="flex items-center gap-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5">
          <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
          <p className="text-[12px] text-rose-200 flex-1">The site is offline: users see the maintenance page. Turn Maintenance Mode off below to bring it back.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {q.data.map((f) => (
          <div
            key={f.key}
            className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong)] hover:border-white/10 transition-colors flex flex-col justify-between space-y-3"
          >
            <div>
              <div className="flex items-start justify-between gap-2.5 mb-1.5">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-white shrink-0">
                    {f.enabled ? <ToggleRight className="h-3.5 w-3.5 text-emerald-400" /> : <ToggleLeft className="h-3.5 w-3.5 text-zinc-500" />}
                  </div>
                  <div>
                    <h2 className="text-[13px] font-semibold text-white">{f.label}</h2>
                    <span className="text-[11px] tabular-nums text-zinc-500">{f.key}</span>
                  </div>
                </div>

                {f.key === "maintenance" ? (
                  <StatusChip status={f.enabled ? "failed" : "success"} label={f.enabled ? "Site offline" : "Site online"} />
                ) : (
                  <StatusChip status={f.enabled ? "success" : "neutral"} label={f.enabled ? "Active" : "Disabled"} />
                )}
              </div>

              <p className="text-[11px] text-zinc-400 leading-normal mb-2.5">
                {f.description}
              </p>

              <div className="space-y-1 text-[11px] text-zinc-500 pt-2 border-t border-white/[0.04]">
                {f.enforced ? (
                  <div className="text-zinc-400">
                    <span className="text-zinc-500">Enforced at:</span> {f.enforced_at.join(", ")}
                  </div>
                ) : (
                  <div className="text-amber-400/90 font-medium">
                    Not enforced in code yet — cannot be toggled.
                  </div>
                )}
                <div>
                  Default state: <span className="text-zinc-300">{f.default ? "On" : "Off"}</span>
                  {f.overridden && <span className="text-amber-400 ml-1">(Overridden)</span>}
                </div>
                {f.overridden && f.reason && (
                  <div className="italic text-zinc-400 truncate">
                    &ldquo;{f.reason}&rdquo; — {f.updated_by ?? "admin"}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-1.5">
              <button
                disabled={!f.enforced || toggle.isPending}
                onClick={() => setActiveToggle(f)}
                className={cn(
                  "w-full h-8 px-2.5 rounded-md border text-[11px] font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed",
                  (f.key === "maintenance" ? !f.enabled : f.enabled)
                    ? "bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border-rose-500/20"
                    : f.key === "maintenance"
                      ? "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30"
                      : "bg-white/[0.04] hover:bg-white/[0.08] text-white border-white/10"
                )}
              >
                {f.key === "maintenance"
                  ? (f.enabled ? "Bring site back online…" : "Turn on maintenance…")
                  : (f.enabled ? "Disable Feature Flag…" : "Enable Feature Flag…")}
              </button>
            </div>
          </div>
        ))}
      </div>

      {activeToggle && activeToggle.key === "maintenance" && !activeToggle.enabled ? (
        <ConfirmDialog
          open
          onClose={() => setActiveToggle(null)}
          title="Take Applivo offline?"
          description="Maintenance Mode takes the whole user app down within seconds."
          confirmLabel="Turn on maintenance"
          confirmationWord="MAINTENANCE"
          requireReason
          reasonPlaceholder="Why the site is going offline (recorded in the audit log)…"
          destructive
          onConfirm={handleToggleConfirm}
        >
          <ul className="rounded-md border border-rose-500/20 bg-rose-500/[0.06] p-2.5 space-y-1 text-[11px] text-zinc-300 list-disc pl-6">
            <li>Every user sees the maintenance page; the Chrome extension stops working.</li>
            <li>Razorpay payment confirmations are still received and processed.</li>
            <li>This admin panel stays open. To bring the site back, come here and turn Maintenance Mode off.</li>
          </ul>
        </ConfirmDialog>
      ) : activeToggle && (
        <ConfirmDialog
          open={!!activeToggle}
          onClose={() => setActiveToggle(null)}
          title={activeToggle.key === "maintenance" ? "Bring Applivo back online?" : `${activeToggle.enabled ? "Disable" : "Enable"} “${activeToggle.label}”`}
          description={activeToggle.key === "maintenance"
            ? "Users regain access within seconds; anyone on the maintenance page is sent back to the app automatically."
            : "This toggle takes effect across all application servers and active users within seconds. An audited reason is required."}
          confirmLabel={activeToggle.key === "maintenance" ? "Go back online" : "Confirm"}
          requireReason={true}
          destructive={activeToggle.key !== "maintenance" && activeToggle.enabled}
          onConfirm={handleToggleConfirm}
        />
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, ToggleLeft, ToggleRight } from "lucide-react";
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
        <p className="text-[13px]">Reading platform feature flags...</p>
      </div>
    );
  }

  if (q.isError || !q.data) {
    return (
      <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[13px]">
        {getErrorMessage(q.error, "Failed to load feature flags")}
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      <div>
        <h1 className="text-[length:var(--fs-title)] font-normal leading-7 text-white tracking-[-0.01em]">Feature Flags &amp; Toggles</h1>
        <p className="text-[12px] text-zinc-400 font-normal mt-0.5">
          Dynamic runtime toggles. Only flags enforced by application code can be modified.
        </p>
      </div>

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
                    <h2 className="text-[13.5px] font-semibold text-white tracking-tight">{f.label}</h2>
                    <span className="text-[10px] font-mono text-zinc-500">{f.key}</span>
                  </div>
                </div>

                <StatusChip
                  status={f.enabled ? "success" : "neutral"}
                  label={f.enabled ? "Active" : "Disabled"}
                />
              </div>

              <p className="text-[12px] text-zinc-400 leading-normal mb-2.5">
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
                  "w-full h-8 px-2.5 rounded-md border text-[12px] font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed",
                  f.enabled
                    ? "bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border-rose-500/20"
                    : "bg-white/[0.04] hover:bg-white/[0.08] text-white border-white/10"
                )}
              >
                {f.enabled ? "Disable Feature Flag…" : "Enable Feature Flag…"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {activeToggle && (
        <ConfirmDialog
          open={!!activeToggle}
          onClose={() => setActiveToggle(null)}
          title={`${activeToggle.enabled ? "Disable" : "Enable"} “${activeToggle.label}”`}
          description={`This toggle takes effect across all application servers and active users within seconds. An audited reason is required.`}
          requireReason={true}
          destructive={activeToggle.enabled}
          onConfirm={handleToggleConfirm}
        />
      )}
    </div>
  );
}

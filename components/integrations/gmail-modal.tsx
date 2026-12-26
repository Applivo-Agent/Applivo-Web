"use client";

import { useState } from "react";
import { ConnectionDialog, PrimaryButton, QuietButton, box, hint } from "@/components/integrations/connection-dialog";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { integrationsApi } from "@/lib/api";

type Suggestion = Awaited<ReturnType<typeof integrationsApi.gmailScan>>["data"]["suggestions"][number];

const LABEL: Record<string, string> = { interview: "Interview", rejection: "Rejection", offer: "Offer", assessment: "Assessment" };

export function GmailModal({ open, onOpenChange, onSuccess }: { open: boolean; onOpenChange: (o: boolean) => void; onSuccess?: () => void }) {
  const [items, setItems] = useState<Suggestion[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState<string | null>(null);

  const scan = async () => {
    setLoading(true);
    try {
      const r = await integrationsApi.gmailScan(14);
      setItems(r.data.suggestions);
    } catch (err) {
      const d = (err as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
      toast.error(typeof d === "string" ? d : (d as { message?: string } | undefined)?.message || "Could not read Gmail.");
    } finally {
      setLoading(false);
    }
  };

  const apply = async (s: Suggestion) => {
    if (!s.application || !s.classification) return;
    setApplying(s.message_id);
    try {
      const r = await integrationsApi.gmailApply({ application_id: s.application.id, classification: s.classification, message_id: s.message_id });
      toast.success(`Application moved to ${r.data.status.replace(/_/g, " ").toLowerCase()}.`);
      setItems((cur) => (cur ? cur.map((x) => (x.message_id === s.message_id ? { ...x, can_apply: false } : x)) : cur));
      onSuccess?.();
    } catch {
      toast.error("Could not update that application.");
    } finally {
      setApplying(null);
    }
  };

  return (
    <ConnectionDialog
      open={open}
      onOpenChange={onOpenChange}
      logo="/logos/gmail.png"
      title="Gmail"
      description="Finds recruiter replies. Read-only: nothing is stored, and your tracker changes only when you press Apply."
      size="md"
    >
        <PrimaryButton onClick={scan} busy={loading}>Scan last 14 days</PrimaryButton>
        {items && items.length === 0 && <p className={hint}>No recruiter-style replies found.</p>}
        <div className="space-y-2">
          {items?.map((s) => (
            <div key={s.message_id} className={cn(box, "p-3 text-[13px]")}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{s.subject || "(no subject)"}</p>
                  <p className="truncate text-[var(--app-text-dim)]">{s.from_name || s.from_domain}</p>
                  {s.application ? (
                    <p className="mt-1">Matches: {s.application.company} · {s.application.title} ({s.application.status.replace(/_/g, " ").toLowerCase()})</p>
                  ) : (
                    <p className="mt-1 text-[var(--app-text-dim)]">No matching application</p>
                  )}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  {s.classification && <span className="text-[12px] font-medium text-[var(--app-text)]">{LABEL[s.classification]}</span>}
                  {s.can_apply && s.classification && s.classification !== "assessment" && (
                    <QuietButton busy={applying === s.message_id} onClick={() => void apply(s)} className="h-8">Apply</QuietButton>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
    </ConnectionDialog>
  );
}

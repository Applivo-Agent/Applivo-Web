"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px] bg-[var(--sx-bg-121215)] border border-zinc-800 text-white p-6">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">Gmail: recruiter replies</DialogTitle>
          <DialogDescription className="text-xs text-zinc-400">
            Read-only. Applivo looks at sender, subject and a short snippet of recent mail, stores none of it, and changes your tracker only when you press Apply.
          </DialogDescription>
        </DialogHeader>
        <Button onClick={scan} disabled={loading} className="h-8 text-xs bg-white text-black hover:bg-zinc-200 font-semibold w-fit">
          {loading ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : null}
          Scan last 14 days
        </Button>
        {items && items.length === 0 && <p className="text-xs text-zinc-400">No recruiter-style replies found.</p>}
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {items?.map((s) => (
            <div key={s.message_id} className="rounded-lg border border-zinc-800 p-3 text-xs">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-white truncate">{s.subject || "(no subject)"}</p>
                  <p className="text-zinc-400 truncate">{s.from_name || s.from_domain}</p>
                  {s.application ? (
                    <p className="text-zinc-300 mt-1">Matches: {s.application.company} · {s.application.title} ({s.application.status.replace(/_/g, " ").toLowerCase()})</p>
                  ) : (
                    <p className="text-zinc-500 mt-1">No matching application</p>
                  )}
                </div>
                <div className="shrink-0 text-right">
                  {s.classification && <span className="text-amber-300">{LABEL[s.classification]}</span>}
                  {s.can_apply && s.classification && s.classification !== "assessment" && (
                    <Button size="sm" disabled={applying === s.message_id} onClick={() => void apply(s)} className="mt-1 h-7 text-[11px] block">Apply</Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

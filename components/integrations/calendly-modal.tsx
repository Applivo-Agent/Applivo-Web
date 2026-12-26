"use client";

import React, { useEffect, useState } from "react";
import { ConnectionDialog, Loading, PrimaryButton, QuietButton, box, field, hint, label, row } from "@/components/integrations/connection-dialog";
import { integrationsApi, type CalendlyPendingMatch } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";

interface CalendlyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemName: string;
}

export function CalendlyModal({
  open,
  onOpenChange,
  itemName,
}: CalendlyModalProps) {
  const [loading, setLoading] = useState(false);
  const [eventTypes, setEventTypes] = useState<Array<Record<string, unknown>>>([]);
  const [events, setEvents] = useState<Array<Record<string, unknown>>>([]);
  const [pending, setPending] = useState<CalendlyPendingMatch[]>([]);
  const [applications, setApplications] = useState<{ id: string; title?: string | null; company?: string | null }[]>([]);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [checking, setChecking] = useState(false);

  const loadPending = async () => {
    const resp = await integrationsApi.calendlyPending();
    setPending(resp.data?.pending || []);
    setApplications(resp.data?.applications || []);
  };

  const checkNow = async () => {
    setChecking(true);
    try {
      const { data } = await integrationsApi.calendlySync();
      toast.success(`${data.created} added to Interviews, ${data.cancelled} cancelled, ${data.pending} to match by hand.`);
      await loadPending();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not check Calendly."));
    } finally {
      setChecking(false);
    }
  };

  const resolve = async (externalId: string, applicationId: string | null) => {
    try {
      if (applicationId) await integrationsApi.calendlyAssign(externalId, applicationId);
      else await integrationsApi.calendlyDismiss(externalId);
      toast.success(applicationId ? "Added to Interviews" : "Booking ignored");
      await loadPending();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update that booking."));
    }
  };

  useEffect(() => {
    if (open) {
      void loadData();
    }
  }, [open]);

  const loadData = async () => {
    setLoading(true);
    void loadPending().catch(() => toast.error("Could not load bookings waiting for a match."));
    try {
      const [typesResp, eventsResp] = await Promise.all([
        integrationsApi.calendlyEventTypes(),
        integrationsApi.calendlyEvents(),
      ]);
      setEventTypes(typesResp.data?.event_types || []);
      setEvents(eventsResp.data?.events || []);
    } catch (err) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Failed to load Calendly data.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const getName = (obj: Record<string, unknown>) => {
    return (obj.name as string) || (obj.title as string) || (obj.uri as string) || "";
  };

  const getDate = (obj: Record<string, unknown>) => {
    const start = (obj.start_time as string) || (obj.start_time_formatted as string) || (obj.created_at as string);
    if (!start) return "";
    try {
      return new Date(start).toLocaleString();
    } catch {
      return start;
    }
  };

  return (
    <ConnectionDialog
      open={open}
      onOpenChange={onOpenChange}
      logo="/logos/calendly.svg"
      title={itemName}
      description="Bookings are added to Interviews. Applivo checks every few minutes."
      size="md"
    >

        {loading ? (
          <Loading />
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <PrimaryButton onClick={checkNow} busy={checking}>Check for new bookings</PrimaryButton>
              <QuietButton
                onClick={() => void loadData()}
                className="h-8 px-2.5">
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </QuietButton>
            </div>

            {pending.length > 0 && (
              <div className="space-y-2">
                <p className={label}>Which application is each booking for?</p>
                <div className={box}>
                  {pending.map((p) => (
                    <div key={p.external_id} className={cn(row, "space-y-2")}>
                      <p>
                        {p.label || "Scheduled meeting"}
                        {p.start_time && <span className="text-[var(--app-text-dim)]"> · {new Date(p.start_time).toLocaleString()}</span>}
                      </p>
                      <div className="flex items-center gap-2">
                        <select
                          aria-label="Application"
                          value={choice[p.external_id] ?? ""}
                          onChange={(e) => setChoice({ ...choice, [p.external_id]: e.target.value })}
                          className={cn(field, "bg-[var(--app-card)]")}
                        >
                          <option value="">Choose an application</option>
                          {applications.map((a) => (
                            <option key={a.id} value={a.id}>
                              {[a.title, a.company].filter(Boolean).join(" at ") || a.id}
                            </option>
                          ))}
                        </select>
                        <PrimaryButton
                          onClick={() => void resolve(p.external_id, choice[p.external_id])}
                          disabled={!choice[p.external_id]}
                          >
                          Add
                        </PrimaryButton>
                        <QuietButton
                          onClick={() => void resolve(p.external_id, null)}
                          >
                          Ignore
                        </QuietButton>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <p className={label}>Event types</p>
              <div className={cn(box, "max-h-36 overflow-y-auto")}>
                {eventTypes.length === 0 ? (
                  <p className={cn(hint, "p-3")}>No event types found.</p>
                ) : (
                  eventTypes.map((et, idx) => (
                    <div key={idx} className={row}>
                      {getName(et)}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-2">
              <p className={label}>Recent scheduled events</p>
              <div className={cn(box, "max-h-36 overflow-y-auto")}>
                {events.length === 0 ? (
                  <p className={cn(hint, "p-3")}>No recent events.</p>
                ) : (
                  events.map((ev, idx) => (
                    <div key={idx} className={row}>
                      <p>{getName(ev)}</p>
                      {getDate(ev) && <p className={hint}>{getDate(ev)}</p>}
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}
    </ConnectionDialog>
  );
}

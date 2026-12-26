"use client";

import React, { useState } from "react";
import { ConnectionDialog, PrimaryButton, QuietButton, box, choice, field, hint, label } from "@/components/integrations/connection-dialog";
import { Globe, ExternalLink, CheckCircle2 } from "lucide-react";
import { integrationsApi } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface CreatedEvent {
  event_id?: string;
  summary?: string;
  html_link?: string;
  start?: string;
  end?: string;
  is_duplicate?: boolean;
}

interface CalendarEventModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function CalendarEventModal({
  open,
  onOpenChange,
  onSuccess,
}: CalendarEventModalProps) {
  // Default to tomorrow 10:00 AM in ISO format local
  const getDefaultDateTime = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(10, 0, 0, 0);
    // format as YYYY-MM-DDTHH:mm
    const pad = (n: number) => (n < 10 ? `0${n}` : n);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const [title, setTitle] = useState("");
  const [startDateTime, setStartDateTime] = useState(getDefaultDateTime());
  const [duration, setDuration] = useState(45);
  const [meetingLink, setMeetingLink] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createdEvent, setCreatedEvent] = useState<CreatedEvent | null>(null);

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter an event or interview title.");
      return;
    }

    setSubmitting(true);
    setCreatedEvent(null);
    try {
      // Convert to ISO 8601 string
      const localDate = new Date(startDateTime);
      const isoString = localDate.toISOString();

      const resp = await integrationsApi.createCalendarEvent({
        title: title.trim(),
        start_time: isoString,
        duration_minutes: duration,
        meeting_link: meetingLink.trim() || undefined,
        description: notes.trim() || undefined,
        user_timezone: timezone,
      });

      const eventData = resp.data?.event;
      setCreatedEvent(eventData ?? null);
      if (eventData?.is_duplicate) {
        toast.info("Existing calendar event found with this title and time.");
      } else {
        toast.success("Event scheduled on your Google Calendar!");
      }
      onSuccess?.();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Failed to create Google Calendar event.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ConnectionDialog
      open={open}
      onOpenChange={onOpenChange}
      logo="/logos/google-calendar.png"
      title="Google Calendar"
      description="Add an interview or a reminder. The same event is never added twice."
      size="md"
      footer={
        <>
          <QuietButton onClick={() => onOpenChange(false)} disabled={submitting}>Close</QuietButton>
          <PrimaryButton type="submit" form="calendar-event" busy={submitting} disabled={!title.trim()}>Add to calendar</PrimaryButton>
        </>
      }
    >

        <form id="calendar-event" onSubmit={handleSchedule} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="event-title" className={cn(label, "block")}>
              Title <span className="text-[var(--app-text-dim)]">*</span>
            </label>
            <input
              id="event-title"
              placeholder="e.g. Technical Screening with Acme Corp"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={field}
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="event-datetime" className={cn(label, "block")}>
                Date and time <span className="text-[var(--app-text-dim)]">*</span>
              </label>
              <input
                id="event-datetime"
                type="datetime-local"
                value={startDateTime}
                onChange={(e) => setStartDateTime(e.target.value)}
                className={field}
                required
              />
            </div>

            <div className="space-y-1.5">
              <p className={label}>Duration</p>
              <div className="grid grid-cols-3 gap-1.5">
                {[30, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDuration(mins)}
                    className={cn(choice(duration === mins), "h-9")}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="event-link" className={cn(label, "block")}>
              Meeting link or place (optional)
            </label>
            <input
              id="event-link"
              placeholder="https://meet.google.com/xyz or Zoom link"
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              className={field}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="event-notes" className={cn(label, "block")}>
              Notes (optional)
            </label>
            <textarea
              id="event-notes"
              placeholder="Prep notes, topics to review, questions to ask the interviewer..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className={cn(field, "h-auto resize-none py-2")}
            />
          </div>

          <div className={cn(hint, "flex items-center gap-2")}>
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>
              Timezone: <strong className="font-medium text-[var(--app-text)]">{timezone}</strong>
            </span>
          </div>

          {createdEvent && (
            <div className={cn(box, "flex items-center justify-between gap-2.5 p-3 text-[13px]")}>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--app-text-dim)]" />
                <div>
                  <span className="font-medium">{createdEvent.summary}</span>
                  <span className="block text-[12px] text-[var(--app-text-dim)]">
                    {createdEvent.is_duplicate ? "Existing event verified" : "Event successfully added to Google Calendar"}
                  </span>
                </div>
              </div>
              {createdEvent.html_link && (
                <a
                  href={createdEvent.html_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 shrink-0 text-[13px] underline"
                >
                  <span>Open in Calendar</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}

        </form>
    </ConnectionDialog>
  );
}

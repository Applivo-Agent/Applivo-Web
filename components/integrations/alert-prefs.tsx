"use client";

import React, { useEffect, useState } from "react";
import { Loading, PrimaryButton, Tick, box, hint, label, row } from "@/components/integrations/connection-dialog";
import { toast } from "sonner";
import { cn, getErrorMessage } from "@/lib/utils";

// Keys are the backend's event names: a different key would be a checkbox that does nothing.
const ALERTS = [
  { key: "job.match_found", label: "New high-match jobs" },
  { key: "application_run.completed", label: "Auto-apply run finished" },
  { key: "application_run.failed", label: "Auto-apply run failed" },
  { key: "application.submitted", label: "Application submitted" },
  { key: "application.status_changed", label: "Application status changes" },
  { key: "interview.scheduled", label: "Interview scheduled" },
  { key: "interview.reminder", label: "Interview reminders" },
  { key: "follow_up.due", label: "Follow-up reminders" },
];

interface AlertPrefsProps {
  load: () => Promise<{ data: { prefs: Record<string, boolean> } }>;
  save: (prefs: Record<string, boolean>) => Promise<unknown>;
}

export function AlertPrefs({ load, save }: AlertPrefsProps) {
  const [prefs, setPrefs] = useState<Record<string, boolean> | null>(null);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let live = true;
    load()
      .then((r) => live && setPrefs(r.data.prefs))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [load]);

  const onSave = async () => {
    if (!prefs) return;
    setSaving(true);
    try {
      await save(prefs);
      toast.success("Alert preferences saved");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not save your preferences."));
    } finally {
      setSaving(false);
    }
  };

  if (failed) return <p className={hint}>Could not load your alert preferences. Close this and try again.</p>;
  if (!prefs) return <Loading />;
  return (
    <div className="space-y-3">
      <p className={label}>Alerts to send</p>
      <div className={box}>
        {ALERTS.map((a) => (
          <label key={a.key} className={cn(row, "flex cursor-pointer items-center gap-2.5")}>
            <Tick checked={!!prefs[a.key]} onCheckedChange={() => setPrefs({ ...prefs, [a.key]: !prefs[a.key] })} />
            <span>{a.label}</span>
          </label>
        ))}
      </div>
      <PrimaryButton onClick={onSave} busy={saving}>Save preferences</PrimaryButton>
    </div>
  );
}

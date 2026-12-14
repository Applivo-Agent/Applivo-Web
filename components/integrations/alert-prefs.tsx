"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/lib/utils";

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

  if (failed) return <p className="text-xs text-zinc-400">Could not load your alert preferences. Close this and try again.</p>;
  if (!prefs) return <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />;
  return (
    <div className="space-y-2">
      <Label className="text-xs text-zinc-300">Alerts to send</Label>
      <div className="space-y-2 border border-[var(--app-border-strong)] rounded-lg p-3 bg-[var(--app-nested)]">
        {ALERTS.map((a) => (
          <label key={a.key} className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer hover:text-white">
            <Checkbox
              checked={!!prefs[a.key]}
              onCheckedChange={() => setPrefs({ ...prefs, [a.key]: !prefs[a.key] })}
              className="border-zinc-600"
            />
            <span>{a.label}</span>
          </label>
        ))}
      </div>
      <Button type="button" onClick={onSave} disabled={saving} className="h-8 text-xs bg-white text-black hover:bg-zinc-200 font-semibold">
        {saving && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
        Save preferences
      </Button>
    </div>
  );
}

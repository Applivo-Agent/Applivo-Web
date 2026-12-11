"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SettingCard, SettingRow, selectCls } from "@/components/settings/card";
import { Toggle } from "@/components/settings/toggle";
import { ConfirmDialog, buttonCls, errorMessage } from "@/components/settings/controls";
import { useSettings } from "@/lib/settings-context";
import { settingsV2Api } from "@/lib/api";
import { PREF_24H, readBoolPref, writeBoolPref } from "@/lib/prefs";

const TIMEZONES: [string, string][] = [
  ["Asia/Kolkata", "Asia/Kolkata (IST, UTC+5:30)"], ["America/New_York", "America/New_York (EST, UTC-5)"], ["America/Los_Angeles", "America/Los_Angeles (PST, UTC-8)"],
  ["America/Chicago", "America/Chicago (CST, UTC-6)"], ["Europe/London", "Europe/London (GMT/BST, UTC+0)"], ["Europe/Berlin", "Europe/Berlin (CET, UTC+1)"],
  ["Asia/Dubai", "Asia/Dubai (GST, UTC+4)"], ["Asia/Singapore", "Asia/Singapore (SGT, UTC+8)"], ["Asia/Tokyo", "Asia/Tokyo (JST, UTC+9)"],
  ["Australia/Sydney", "Australia/Sydney (AEST, UTC+10)"], ["UTC", "UTC (Coordinated Universal Time)"],
];

export function GeneralSection() {
  const { settings, saveSection } = useSettings();
  const qc = useQueryClient();
  const [is24Hour, setIs24Hour] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => { setIs24Hour(readBoolPref(PREF_24H, false)); }, []);

  const reset = async () => {
    setResetting(true);
    try {
      await settingsV2Api.resetSystem("RESET");
      await qc.invalidateQueries({ queryKey: ["settings-v2"] });
      toast.success("Account preferences reset to defaults");
      setConfirmReset(false);
    } catch (e) {
      toast.error(errorMessage(e, "Could not reset preferences"));
    } finally { setResetting(false); }
  };

  return (
    <div>
      <SettingCard anchor="general-regional" title="Regional & localization" description="How dates and times are shown.">
        <SettingRow anchor="timezone" label="Time zone" description="Dates and times in the app use this time zone. It does not change when automations run. Saved to your account.">
          <select aria-label="Time zone" value={settings.timezone} onChange={(e) => void saveSection("general", { timezone: e.target.value })} className={selectCls}>
            {!TIMEZONES.some(([v]) => v === settings.timezone) && settings.timezone && <option value={settings.timezone}>{settings.timezone} (current)</option>}
            {TIMEZONES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </SettingRow>
        <SettingRow anchor="language" label="Language" description="The interface is currently available in English only.">
          <span className="inline-flex h-9 items-center rounded-lg border border-[var(--app-border-strong)] px-3 text-[13px] text-zinc-200">English</span>
        </SettingRow>
        <SettingRow anchor="time-format" label="24-hour time" description="Show times as 20:00 instead of 8:00 PM. Stored in this browser only.">
          <Toggle checked={is24Hour} onChange={(c) => { setIs24Hour(c); writeBoolPref(PREF_24H, c); toast.success(c ? "24-hour clock on" : "12-hour clock on"); }} label="24-hour time" />
        </SettingRow>
      </SettingCard>

      <SettingCard anchor="general-reset" title="Reset preferences" description="Put the saved account preferences (time zone, density, notification and automation options) back to their defaults. Your profile, resumes and applications are not touched.">
        <button type="button" className={buttonCls} onClick={() => setConfirmReset(true)}>Reset preferences…</button>
      </SettingCard>

      <ConfirmDialog
        open={confirmReset} onOpenChange={setConfirmReset} busy={resetting} destructive confirmLabel="Reset preferences" onConfirm={() => void reset()}
        title="Reset all preferences?" description="This restores every saved account preference to its default. It can't be undone, but nothing else in your account changes."
      />
    </div>
  );
}

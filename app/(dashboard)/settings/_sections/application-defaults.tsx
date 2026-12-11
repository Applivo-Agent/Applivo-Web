"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ClipboardCheck } from "lucide-react";
import { SettingCard, SettingRow } from "@/components/settings/card";
import { Toggle } from "@/components/settings/toggle";
import { api } from "@/lib/api";

interface Defaults {
  availability: string | null;
  notice_period: string | null;
  expected_stipend: string | null;
  relocation: "yes" | "no" | null;
  tick_declarations: boolean;
}

const EMPTY: Defaults = { availability: null, notice_period: null, expected_stipend: null, relocation: null, tick_declarations: false };
const INPUT = "h-9 w-full max-w-[260px] bg-[var(--app-card)] border border-[var(--app-border-strong)] rounded-lg px-3 text-[13px] text-white focus:outline-none focus:border-white/30 transition-colors";

/** The user's own saved answers to personal application questions. The agent uses ONLY what is saved here; anything left empty still asks you. */
export function ApplicationDefaultsCard() {
  const [d, setD] = useState<Defaults>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    let off = false;
    api.get<Defaults>("/settings/application-defaults")
      .then((r) => { if (!off) { setD({ ...EMPTY, ...r.data }); setLoaded(true); } })
      .catch(() => { if (!off) setLoaded(true); });
    return () => { off = true; };
  }, []);

  const set = (patch: Partial<Defaults>) => { setD((p) => ({ ...p, ...patch })); setDirty(true); };

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await api.put<Defaults>("/settings/application-defaults", {
        availability: d.availability?.trim() || null,
        notice_period: d.notice_period?.trim() || null,
        expected_stipend: d.expected_stipend?.trim() || null,
        relocation: d.relocation,
        tick_declarations: d.tick_declarations,
      });
      setD({ ...EMPTY, ...data });
      setDirty(false);
      toast.success("Application defaults saved");
    } catch (err) {
      const e = err as { response?: { data?: { detail?: unknown } } };
      const detail = e.response?.data?.detail;
      toast.error(typeof detail === "string" ? detail : "Could not save. Check the stipend is a number.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SettingCard
      anchor="application-answers"
      title="Application defaults"
      description="Your own answers to questions the agent never guesses. Saved answers are used so applications finish on their own; anything left empty still stops and asks you."
      icon={<ClipboardCheck className="w-4 h-4 text-white" />}
    >
      <div className="space-y-1">
        <SettingRow anchor="answer-availability" label="Availability" description="Used for 'when can you join / are you available' questions (a text answer or a matching option)">
          <>
            <input list="availability-options" className={INPUT} placeholder="e.g. Immediately" maxLength={80} disabled={!loaded}
              value={d.availability ?? ""} onChange={(e) => set({ availability: e.target.value })} />
            <datalist id="availability-options"><option value="Immediately" /><option value="Within 15 days" /><option value="Within 30 days" /></datalist>
          </>
        </SettingRow>
        <SettingRow anchor="answer-notice" label="Notice period" description="Used for notice-period questions">
          <input className={INPUT} placeholder="e.g. Immediately" maxLength={60} disabled={!loaded} value={d.notice_period ?? ""} onChange={(e) => set({ notice_period: e.target.value })} />
        </SettingRow>
        <SettingRow anchor="answer-stipend" label="Expected stipend (INR per month)" description="Used for expected-stipend questions. Never used for 'current' pay questions">
          <input className={INPUT} placeholder="e.g. 10000" inputMode="numeric" maxLength={40} disabled={!loaded} value={d.expected_stipend ?? ""} onChange={(e) => set({ expected_stipend: e.target.value })} />
        </SettingRow>
        <SettingRow anchor="answer-relocate" label="Willing to relocate" description="Used for relocation and travel questions">
          <select className={INPUT} disabled={!loaded} value={d.relocation ?? ""} onChange={(e) => set({ relocation: (e.target.value || null) as Defaults["relocation"] })}>
            <option value="">Not set (ask me)</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </SettingRow>
        <SettingRow anchor="answer-declarations" label="Tick required declarations" description="Tick required 'I agree / I confirm / terms' checkboxes on the application for you. Marketing, newsletter and data-sharing boxes are never ticked">
          <Toggle checked={d.tick_declarations} onChange={(v) => set({ tick_declarations: v })} />
        </SettingRow>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button onClick={save} disabled={!dirty || saving || !loaded}
          className="h-9 rounded-lg bg-white px-4 text-[13px] font-medium text-black transition-opacity disabled:opacity-40">
          {saving ? "Saving…" : "Save defaults"}
        </button>
        {dirty && <span className="text-[12px] text-zinc-400">Unsaved changes</span>}
      </div>
    </SettingCard>
  );
}

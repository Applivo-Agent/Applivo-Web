"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SettingCard, SettingRow, selectCls } from "@/components/settings/card";
import { Note, SaveHint, TagInput, Unavailable, primaryBtnCls, buttonCls, useSaver } from "@/components/settings/controls";
import { profileApi } from "@/lib/api";

interface Prefs { desired_roles: string[]; desired_locations: string[]; experience_level: string }
const LEVELS: [string, string][] = [["unknown", "Not set"], ["entry", "Entry level / intern"], ["mid", "Mid level"], ["senior", "Senior"], ["lead", "Lead"], ["executive", "Executive"]];

export function JobPreferencesSection() {
  const qc = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["profile-prefs"], queryFn: () => profileApi.get().then((r) => r.data as Record<string, unknown>) });
  const saved: Prefs | null = useMemo(() => data ? {
    desired_roles: (data.desired_roles as string[]) ?? [], desired_locations: (data.desired_locations as string[]) ?? [],
    experience_level: String(data.experience_level ?? "unknown").toLowerCase(),
  } : null, [data]);
  const [edits, setEdits] = useState<Partial<Prefs>>({});          // only what the user changed; the rest comes from the server
  const saver = useSaver();

  if (isLoading) return <div className="h-48 animate-pulse rounded-lg bg-white/[0.04]" />;
  if (isError || !saved) return <Note tone="warn">Could not load your job preferences. <button type="button" className="underline" onClick={() => void refetch()}>Try again</button></Note>;
  const form: Prefs = { ...saved, ...edits };
  const setForm = (next: Prefs) => setEdits(Object.fromEntries((Object.keys(next) as (keyof Prefs)[]).filter((k) => JSON.stringify(next[k]) !== JSON.stringify(saved[k])).map((k) => [k, next[k]])) as Partial<Prefs>);
  const dirty = Object.keys(edits).length > 0;
  const save = async () => {
    const ok = await saver.run(async () => { await profileApi.update(form as unknown as Record<string, unknown>); await qc.invalidateQueries({ queryKey: ["profile-prefs"] }); return true; });
    if (ok) setEdits({});
  };

  return (
    <div>
      <SettingCard anchor="job-roles" title="What you're looking for" description="Used by job analysis and by the AI when it writes answers for you. Applivo does not change your search results behind your back; these guide matching and wording.">
        <SettingRow anchor="roles" label="Target roles" description="Press Enter or comma after each. Examples: Backend Engineer, Data Science Intern.">
          <TagInput label="Target roles" value={form.desired_roles} onChange={(v) => setForm({ ...form, desired_roles: v })} placeholder="Add a role" />
        </SettingRow>
        <SettingRow anchor="locations" label="Preferred locations" description="Cities or regions. Used to judge whether a listing is a location fit.">
          <TagInput label="Preferred locations" value={form.desired_locations} onChange={(v) => setForm({ ...form, desired_locations: v })} placeholder="Add a location" />
        </SettingRow>
        <SettingRow anchor="experience" label="Experience level" description="Used when analysing how well a job fits you.">
          <select aria-label="Experience level" className={selectCls} value={form.experience_level} onChange={(e) => setForm({ ...form, experience_level: e.target.value })}>
            {LEVELS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </SettingRow>
        <div className="flex items-center gap-3 pt-4">
          <button type="button" className={primaryBtnCls} disabled={!dirty || saver.busy} onClick={() => void save()}>Save preferences</button>
          <button type="button" className={buttonCls} disabled={!dirty || saver.busy} onClick={() => setEdits({})}>Discard changes</button>
          {dirty && saver.state === "idle" ? <span className="text-[12px] text-zinc-400">Unsaved changes</span> : <SaveHint state={saver.state} error={saver.error} />}
        </div>
      </SettingCard>

      <SettingCard anchor="job-skills" title="Skills" description="Your skills come from your profile and resume.">
        <Link href="/profile" className={buttonCls}>Edit skills in Profile</Link>
      </SettingCard>

      <SettingCard anchor="job-unavailable" title="Not applied yet" description="Preferences Applivo can store but does not use when matching.">
        <div className="space-y-2">
          <Unavailable title="Remote / hybrid preference, minimum salary, companies to avoid, employment type">Matching doesn&apos;t read these today, so there is no control for them. They will appear here once they affect results.</Unavailable>
        </div>
      </SettingCard>
    </div>
  );
}

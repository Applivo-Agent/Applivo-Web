"use client";

import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SettingCard, SettingRow, selectCls } from "@/components/settings/card";
import { Note, SaveHint, Unavailable, buttonCls, useSaver } from "@/components/settings/controls";
import { ExtPrefRows } from "@/components/settings/extension-panel";
import { ApplicationDefaultsCard } from "./application-defaults";
import { resumesApi } from "@/lib/api";

interface ResumeRow { id: string; name?: string; is_default?: boolean }

function DefaultResumeRow() {
  const qc = useQueryClient();
  const saver = useSaver();
  const { data, isLoading, isError } = useQuery({ queryKey: ["resumes"], queryFn: () => resumesApi.list().then((r) => r.data as ResumeRow[]) });
  if (isLoading) return <div className="h-10 animate-pulse rounded-lg bg-white/[0.04]" />;
  if (isError) return <Note tone="warn">Could not load your resumes.</Note>;
  const resumes = data ?? [];
  if (resumes.length === 0) return <Note>No resume uploaded yet. <Link href="/resumes" className="underline">Upload one</Link> and it will be used for applications.</Note>;
  const current = resumes.find((r) => r.is_default)?.id ?? "";
  return (
    <SettingRow anchor="default-resume" label="Default resume" description="The primary resume used for autofill and as the base for tailored versions.">
      <div className="flex flex-col items-end gap-1.5">
        <select aria-label="Default resume" className={selectCls} value={current} disabled={saver.busy}
          onChange={(e) => void saver.run(async () => { await resumesApi.setDefault(e.target.value); await qc.invalidateQueries({ queryKey: ["resumes"] }); })}>
          {!current && <option value="">Choose a resume…</option>}
          {resumes.map((r) => <option key={r.id} value={r.id}>{r.name || "Untitled resume"}</option>)}
        </select>
        <SaveHint state={saver.state} error={saver.error} />
      </div>
    </SettingRow>
  );
}

export function AutofillSection() {
  return (
    <div>
      <SettingCard anchor="autofill-resume" title="Resume" description="Which resume Applivo uses when it fills applications.">
        <DefaultResumeRow />
        <div className="pt-3"><Link href="/resumes" className={buttonCls}>Manage resumes</Link></div>
      </SettingCard>

      <SettingCard anchor="autofill-assistant" title="Assistant and tracking" description="Shared with Browser Extension settings: change it in either place and the extension follows.">
        <ExtPrefRows />
      </SettingCard>

      <ApplicationDefaultsCard />

      <SettingCard anchor="autofill-submit" title="Submitting an application" description="How final submission is protected.">
        <div className="space-y-3">
          <Note>Nothing is submitted for you unless you authorize automatic submission for a run on Applivo. Each run asks you first, and applications that need your input are skipped, never guessed. This is a product rule, not a setting, so it can&apos;t be switched off here.</Note>
          <Unavailable title="Profile autofill switch, duplicate-detection options, review-before-fill">
            The extension fills forms from your saved profile when you start a fill, and duplicate applications are always prevented. Neither is configurable, so no switch is shown.
          </Unavailable>
        </div>
      </SettingCard>
    </div>
  );
}

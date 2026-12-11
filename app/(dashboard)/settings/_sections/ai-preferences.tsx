"use client";

import Link from "next/link";
import { SettingCard } from "@/components/settings/card";
import { Note, Unavailable, buttonCls } from "@/components/settings/controls";

export function AiPreferencesSection({ goTo }: { goTo: (tab: string, focus?: string) => void }) {
  return (
    <div>
      <SettingCard anchor="ai-use" title="How Applivo uses AI with your information" description="So it's clear what leaves your account.">
        <div className="space-y-2 text-[13px] leading-relaxed text-zinc-300">
          <p>When you ask Lumi a question, generate a cover letter, analyse a job or fill an application, the relevant parts of your profile, resume and the job description are sent to an AI service to produce the answer.</p>
          <p>Answers are suggestions for you to review. Applivo does not use them to change your plan, limits or permissions.</p>
        </div>
      </SettingCard>

      <SettingCard anchor="ai-resume" title="Resume for AI tasks" description="AI-assisted tasks use your default resume.">
        <button type="button" className={buttonCls} onClick={() => goTo("autofill", "default-resume")}>Choose default resume</button>
      </SettingCard>

      <SettingCard anchor="ai-tone" title="Tone for cover letters" description="Tone can be chosen each time you generate a cover letter.">
        <Link href="/cover-letters" className={buttonCls}>Open Cover Letters</Link>
      </SettingCard>

      <SettingCard anchor="ai-unavailable" title="Not available" description="Preferences that are stored but not applied by any generator today.">
        <div className="space-y-3">
          <Unavailable title="Preferred answer length, response tone, reasoning depth, show match explanations">
            Applivo saves some of these, but no part of the AI pipeline reads them yet, so changing them would do nothing. They&apos;ll be added here once they take effect.
          </Unavailable>
          <Note>Model choice, provider keys and cost limits are managed by Applivo and aren&apos;t user settings.</Note>
        </div>
      </SettingCard>
    </div>
  );
}

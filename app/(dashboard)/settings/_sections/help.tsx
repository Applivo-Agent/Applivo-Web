"use client";

import Link from "next/link";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { SettingCard, SettingRow } from "@/components/settings/card";
import { Note, buttonCls } from "@/components/settings/controls";
import { useExtSettings } from "@/components/settings/extension-panel";
import { useExtension } from "@/lib/extension";
import { useSettings } from "@/lib/settings-context";
import { useThemePreference } from "@/lib/theme-client";

const STEPS: [string, string][] = [
  ["The assistant doesn't appear on a job page", "Open Browser Extension settings: check the assistant and that site are switched on, and that the status is Connected. Then reload the job page."],
  ["The status says Disconnected or Connection failed", "Use Reconnect in Browser Extension settings and approve the prompt on the Applivo page. If it keeps failing, disconnect and connect again."],
  ["It says a plan is required", "The extension needs a plan or a running free trial. Open Subscription & Billing to start or renew."],
  ["An application didn't show up on the dashboard", "Check \"Save applications to my dashboard\" is on. A job only becomes Applied when the site confirms the submission."],
  ["Messages are empty", "Open the conversation on the source site, then press Sync messages on the Messages page."],
];

export function HelpSection() {
  const ext = useExtension();
  const { data } = useExtSettings();
  const { settings } = useSettings();
  const { preference } = useThemePreference();

  // Privacy-safe: states and versions only. No tokens, no emails, no message or application content.
  const diagnostics = {
    generated_at: new Date().toISOString(),
    extension: { status: ext.status, version: ext.info?.version ?? null, linked_browsers: data?.connection.devices ?? null, last_active: data?.connection.last_seen_at ?? null },
    access: data ? { entitled: data.entitlement.entitled, reason: data.entitlement.reason } : null,
    preferences: data ? { assistant: data.settings.assistant_enabled, tracking: data.settings.track_applications, sites_off: Object.entries(data.settings.platforms).filter(([, on]) => !on).map(([k]) => k) } : null,
    app: { version: process.env.NEXT_PUBLIC_APP_VERSION, theme: preference, time_zone: settings.timezone, browser: typeof navigator !== "undefined" ? navigator.userAgent : null },
  };

  return (
    <div>
      <SettingCard anchor="help-docs" title="Documentation and support" description="Where to find answers or get in touch.">
        <SettingRow label="Documentation" description="Guides for every part of Applivo."><Link href="/docs" className={buttonCls}>Open docs</Link></SettingRow>
        <SettingRow label="Contact &amp; feedback" description="Report a problem or send feedback."><Link href="/contact" className={buttonCls}>Contact us</Link></SettingRow>
        <SettingRow label="Privacy policy"><Link href="/docs/privacy-policy" className={buttonCls}>Read policy</Link></SettingRow>
        <SettingRow label="Terms of use"><Link href="/docs/terms-of-use" className={buttonCls}>Read terms</Link></SettingRow>
      </SettingCard>

      <SettingCard anchor="help-trouble" title="Troubleshooting" description="The common ones, and what to check.">
        <ul className="space-y-3">
          {STEPS.map(([q, a]) => (
            <li key={q}><p className="text-[13px] font-medium text-white">{q}</p><p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-400">{a}</p></li>
          ))}
        </ul>
      </SettingCard>

      <SettingCard anchor="help-diagnostics" title="Connection diagnostics" description="A short, privacy-safe summary you can paste into a support message.">
        <pre className="max-h-64 overflow-auto rounded-lg border border-[var(--app-border)] bg-[var(--app-inset)] p-3 font-mono text-[11.5px] leading-relaxed text-zinc-300">{JSON.stringify(diagnostics, null, 2)}</pre>
        <div className="flex items-center gap-3 pt-3">
          <button type="button" className={buttonCls} onClick={() => { void navigator.clipboard?.writeText(JSON.stringify(diagnostics, null, 2)).then(() => toast.success("Copied")).catch(() => toast.error("Could not copy")); }}><Copy className="h-3.5 w-3.5" /> Copy</button>
          <span className="text-[12px] text-zinc-500">Contains no tokens, email addresses or application content.</span>
        </div>
      </SettingCard>

      <SettingCard anchor="help-version" title="About" description="">
        <SettingRow label="Extension version"><span className="text-[13px] text-zinc-200">{ext.info?.version ? `v${ext.info.version}` : "Not detected"}</span></SettingRow>
        <SettingRow label="Web app version"><span className="text-[13px] text-zinc-200">v{process.env.NEXT_PUBLIC_APP_VERSION}</span></SettingRow>
      </SettingCard>
      <div className="pt-2"><Note>Nothing on this page sends data anywhere. The diagnostics are only copied if you press Copy.</Note></div>
    </div>
  );
}

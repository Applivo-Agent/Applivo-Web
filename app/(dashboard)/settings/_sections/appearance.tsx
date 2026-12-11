"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { SettingCard, SettingRow } from "@/components/settings/card";
import { Toggle } from "@/components/settings/toggle";
import { Note } from "@/components/settings/controls";
import { useSettings } from "@/lib/settings-context";
import { PREF_MOTION, readBoolPref, writeBoolPref } from "@/lib/prefs";
import { cn } from "@/lib/utils";
import { useThemePreference } from "@/lib/theme-client";
import type { ThemePreference } from "@/lib/theme";

/* Fixed palettes for the previews: a preview shows what that theme looks like, whatever theme is active now. */
const LIGHT = { canvas: "#F6F6F7", side: "#FFFFFF", card: "#FFFFFF", line: "#E4E4E7", strong: "#18181B", soft: "#A1A1AA", accent: "#18181B" };
const DARK = { canvas: "#171717", side: "#111111", card: "#212121", line: "#383838", strong: "#F2F2F2", soft: "#909090", accent: "#F2F2F2" };

function Mini({ p }: { p: typeof LIGHT }) {
  return (
    <div className="absolute inset-0 flex" style={{ background: p.canvas }} aria-hidden>
      <div className="w-[26%] space-y-1.5 p-2" style={{ background: p.side, borderRight: `1px solid ${p.line}` }}>
        <div className="h-1.5 w-3/4 rounded-sm" style={{ background: p.strong }} />
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-1 rounded-sm" style={{ background: i === 0 ? p.accent : p.soft, width: `${70 - i * 8}%`, opacity: i === 0 ? 1 : 0.55 }} />)}
      </div>
      <div className="flex-1 space-y-1.5 p-2">
        <div className="h-1.5 w-1/3 rounded-sm" style={{ background: p.strong }} />
        <div className="grid grid-cols-3 gap-1.5">
          {[0, 1, 2].map((i) => <div key={i} className="h-6 rounded" style={{ background: p.card, border: `1px solid ${p.line}` }} />)}
        </div>
        <div className="h-11 rounded" style={{ background: p.card, border: `1px solid ${p.line}` }}>
          <div className="m-1.5 h-1 w-1/2 rounded-sm" style={{ background: p.soft, opacity: 0.7 }} />
          <div className="m-1.5 h-1 w-2/3 rounded-sm" style={{ background: p.soft, opacity: 0.4 }} />
        </div>
      </div>
    </div>
  );
}

const OPTIONS: { value: ThemePreference; label: string; hint: string }[] = [
  { value: "system", label: "System", hint: "Follows your device" },
  { value: "light", label: "Light", hint: "Bright surfaces" },
  { value: "dark", label: "Dark", hint: "Low-glare surfaces" },
];

export function AppearanceSection() {
  const { settings, saveSection } = useSettings();
  const { mounted, preference, setPreference, enabled } = useThemePreference();
  const [smooth, setSmooth] = useState(true);
  useEffect(() => { setSmooth(readBoolPref(PREF_MOTION, true)); }, []);

  return (
    <div>
      <SettingCard anchor="theme" title="Theme" description="Choose how Applivo looks. The choice applies to the whole app right away, is remembered on this device, and follows you across devices when you're signed in.">
        {!enabled && <div className="mb-3"><Note tone="warn">Theme switching is turned off in this build, so Applivo always shows the dark theme.</Note></div>}
        <div role="radiogroup" aria-label="Theme" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {OPTIONS.map((o) => {
            const selected = mounted && (enabled ? preference === o.value : o.value === "dark");
            return (
              <button
                key={o.value} type="button" role="radio" aria-checked={selected} disabled={!enabled}
                onClick={() => setPreference(o.value)}
                className={cn(
                  "group rounded-xl border p-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] disabled:cursor-not-allowed",
                  selected ? "border-[var(--app-text)] bg-[var(--app-nested)]" : "border-[var(--app-border-strong)] hover:border-[var(--app-border-emph,#71717a)]"
                )}
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-[var(--app-border)]">
                  {o.value === "system" ? (
                    <>
                      <Mini p={LIGHT} />
                      <div className="absolute inset-0" style={{ clipPath: "polygon(58% 0, 100% 0, 100% 100%, 38% 100%)" }}><Mini p={DARK} /></div>
                    </>
                  ) : <Mini p={o.value === "light" ? LIGHT : DARK} />}
                </div>
                <div className="flex items-center justify-between px-1 pb-0.5 pt-2">
                  <div>
                    <p className="text-[13px] font-medium text-white">{o.label}</p>
                    <p className="text-[11.5px] text-zinc-400">{o.hint}</p>
                  </div>
                  <span className={cn("flex h-5 w-5 items-center justify-center rounded-full border", selected ? "border-transparent bg-[var(--app-text)] text-[var(--app-bg)]" : "border-[var(--app-border-strong)]")}>
                    {selected && <Check className="h-3 w-3 stroke-[3]" aria-hidden />}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </SettingCard>

      <SettingCard anchor="appearance-layout" title="Layout & motion" description="How densely content is laid out, and whether the interface animates.">
        <SettingRow anchor="density" label="Density" description="Spacing between sections, card padding, table rows and grids. Saved to your account.">
          <div role="radiogroup" aria-label="Density" className="flex w-full items-center gap-0.5 rounded-lg border border-[var(--app-border-strong)] p-0.5 sm:w-auto">
            {(["compact", "comfortable", "spacious"] as const).map((d) => (
              <button key={d} type="button" role="radio" aria-checked={settings.dashboardLayout === d} onClick={() => void saveSection("general", { dashboard_layout: d })}
                className={cn("h-8 flex-1 rounded-md px-3 text-[13px] capitalize transition-colors sm:flex-initial", settings.dashboardLayout === d ? "bg-[var(--app-active)] text-white" : "text-zinc-400 hover:text-zinc-100")}>{d}</button>
            ))}
          </div>
        </SettingRow>
        <SettingRow anchor="motion" label="Smooth transitions" description="Turn off to remove animated transitions across the app (reduced motion). Stored in this browser.">
          <Toggle checked={smooth} onChange={(c) => { setSmooth(c); writeBoolPref(PREF_MOTION, c); toast.success(c ? "Smooth transitions on" : "Reduced motion on"); }} label="Smooth transitions" />
        </SettingRow>
      </SettingCard>
    </div>
  );
}

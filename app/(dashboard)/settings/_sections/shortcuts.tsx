"use client";

import { SettingCard, SettingRow } from "@/components/settings/card";
import { Note } from "@/components/settings/controls";

function Keys({ keys }: { keys: string[] }) {
  return <span className="flex items-center gap-1">{keys.map((k) => <kbd key={k} className="rounded-md border border-[var(--app-border-strong)] bg-[var(--app-nested)] px-1.5 py-0.5 font-mono text-[11.5px] text-zinc-200">{k}</kbd>)}</span>;
}

export function ShortcutsSection() {
  return (
    <div>
      <SettingCard anchor="shortcuts-nav" title="Navigation" description="Shortcuts that work in Applivo today.">
        <SettingRow label="Search pages" description="Focuses the sidebar search (and expands the sidebar if it's collapsed)."><Keys keys={["⌘ / Ctrl", "K"]} /></SettingRow>
        <SettingRow label="Open the first match" description="While the sidebar search has focus."><Keys keys={["Enter"]} /></SettingRow>
        <SettingRow label="Clear the search" description="While the sidebar search has focus."><Keys keys={["Esc"]} /></SettingRow>
      </SettingCard>
      <SettingCard anchor="shortcuts-settings" title="In Settings" description="Moving around this page.">
        <SettingRow label="Switch category" description="With a category focused in the settings list."><Keys keys={["↑", "↓"]} /></SettingRow>
        <SettingRow label="Settings search" description="Type to find a setting, then press Enter to open the first result."><Keys keys={["Enter"]} /></SettingRow>
      </SettingCard>
      <SettingCard anchor="shortcuts-custom" title="Customising" description="">
        <Note>Shortcuts can&apos;t be remapped. Applivo doesn&apos;t have a command palette or page-jump keys, so none are listed; only shortcuts that exist are shown.</Note>
      </SettingCard>
    </div>
  );
}

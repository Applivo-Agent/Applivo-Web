"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { SettingCard, SettingRow } from "@/components/settings/card";
import { Note, StatusDot, buttonCls } from "@/components/settings/controls";
import { useExtension } from "@/lib/extension";
import { integrationsApi, type IntegrationItem } from "@/lib/api";

const STATUS: Record<IntegrationItem["status"], { tone: "ok" | "warn" | "bad" | "idle"; label: string }> = {
  connected: { tone: "ok", label: "Connected" }, not_connected: { tone: "idle", label: "Not connected" }, setup_required: { tone: "warn", label: "Setup required" }, upgrade_required: { tone: "warn", label: "Pro & Premium" },
  coming_soon: { tone: "idle", label: "Coming soon" }, needs_reauth: { tone: "warn", label: "Needs reconnecting" }, error: { tone: "bad", label: "Error" },
  available_manually: { tone: "idle", label: "Manual" },
};
const EXT: Record<string, { tone: "ok" | "warn" | "bad" | "idle"; label: string }> = {
  checking: { tone: "idle", label: "Checking…" }, not_installed: { tone: "idle", label: "Not detected" }, disconnected: { tone: "warn", label: "Disconnected" },
  connected: { tone: "ok", label: "Connected" }, expired: { tone: "bad", label: "Connection failed" }, subscription_required: { tone: "warn", label: "Plan required" },
};

export function IntegrationsSection({ goTo }: { goTo: (tab: string, focus?: string) => void }) {
  const ext = useExtension();
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["integrations"], queryFn: () => integrationsApi.list().then((r) => r.data), staleTime: 30_000 });
  const items = (data ?? []).filter((i) => i.status !== "coming_soon");
  const e = EXT[ext.status] ?? EXT.checking;

  return (
    <div>
      <SettingCard anchor="integrations-extension" title="Browser extension" description="Fills and tracks applications on supported job sites from your own browser.">
        <SettingRow label="Chrome extension" description={ext.info?.version ? `Version ${ext.info.version}` : "Version unknown"}>
          <div className="flex items-center gap-3"><StatusDot tone={e.tone} label={e.label} /><button type="button" className={buttonCls} onClick={() => goTo("extension")}>Configure</button></div>
        </SettingRow>
      </SettingCard>

      <SettingCard anchor="integrations-list" title="Connected services" description="The same connections you manage on the Connections page; nothing is duplicated here.">
        {isLoading ? <div className="h-24 animate-pulse rounded-lg bg-white/[0.04]" />
          : isError ? <Note tone="warn">Could not load your integrations. <button type="button" className="underline" onClick={() => void refetch()}>Try again</button></Note>
          : items.length === 0 ? <p className="text-[13px] text-zinc-400">No integrations are available yet.</p>
          : (
            <div>
              {items.map((i) => {
                const s = STATUS[i.status] ?? STATUS.not_connected;
                return (
                  <SettingRow key={i.id} label={i.name} description={i.account_identifier || i.account_email || i.status_message || i.capabilities?.slice(0, 3).join(" · ")}>
                    <StatusDot tone={s.tone} label={s.label} />
                  </SettingRow>
                );
              })}
            </div>
          )}
        <div className="pt-3"><Link href="/connect" className={buttonCls}>Open Connections</Link></div>
      </SettingCard>
    </div>
  );
}

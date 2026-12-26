"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { extApi, type ExtSettings, type ExtSettingsView } from "@/lib/api";
import { useExtension, type ExtensionStatus } from "@/lib/extension";
import { Toggle } from "@/components/settings/toggle";
import { SettingCard, SettingRow } from "@/components/settings/card";
import { ConfirmDialog, Note, StatusDot, buttonCls, errorMessage, SaveHint, useSaver } from "@/components/settings/controls";

const KEY = ["ext-settings"];

export function ago(iso?: string | null): string {
  if (!iso) return "never";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "unknown";
  const s = Math.max(0, (Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return d.toLocaleDateString();
}

/** The one source of truth for extension preferences: the server (GET/PUT /ext/settings). Switches wait for the server's
 *  answer, so a failed save never leaves a switch showing something that was not stored. */
export function useExtSettings() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: KEY, queryFn: () => extApi.getSettings().then((r) => r.data), staleTime: 15_000 });
  const saver = useSaver();
  const mut = useMutation({
    mutationFn: (patch: Parameters<typeof extApi.updateSettings>[0]) => extApi.updateSettings(patch).then((r) => r.data.settings),
    onSuccess: (settings: ExtSettings) => qc.setQueryData<ExtSettingsView>(KEY, (v) => (v ? { ...v, settings } : v)),
  });
  const save = (patch: Parameters<typeof extApi.updateSettings>[0]) => saver.run(() => mut.mutateAsync(patch));
  return { ...q, save, saver, pending: mut.isPending, reload: () => qc.invalidateQueries({ queryKey: KEY }) };
}

/** Assistant + tracking switches, used by both "Applications & Autofill" and "Browser Extension". */
export function ExtPrefRows() {
  const { data, save, saver, pending, isLoading, isError } = useExtSettings();
  if (isLoading) return <div className="h-24 animate-pulse rounded-lg bg-white/[0.04]" />;
  if (isError || !data) return <Note tone="warn">Could not load your extension preferences. Reload the page to try again.</Note>;
  const s = data.settings;
  return (
    <div>
      <SettingRow anchor="ext-assistant" label="Show the Applivo assistant" description="The floating panel on supported application pages. Off keeps the extension quiet unless you start a run from Applivo.">
        <Toggle checked={s.assistant_enabled} onChange={(v) => void save({ assistant_enabled: v })} label="Show the Applivo assistant" disabled={pending} />
      </SettingRow>
      <SettingRow anchor="ext-tracking" label="Save applications to my dashboard" description={`Records the job and its outcome. A job is marked Applied only when the site confirms the submission. Last recorded: ${ago(data.last_tracked_at)}.`}>
        <Toggle checked={s.track_applications} onChange={(v) => void save({ track_applications: v })} label="Save applications to my dashboard" disabled={pending} />
      </SettingRow>
      <div className="pt-2"><SaveHint state={saver.state} error={saver.error} /></div>
    </div>
  );
}

const CONNECTION: Record<ExtensionStatus, { tone: "ok" | "warn" | "bad" | "idle"; label: string; hint: string }> = {
  checking: { tone: "idle", label: "Checking…", hint: "Asking the extension for its state." },
  not_installed: { tone: "idle", label: "Not detected", hint: "The extension did not answer in this browser. Install or enable it, then press Test connection." },
  disconnected: { tone: "warn", label: "Disconnected", hint: "Installed, but not linked to this account." },
  connected: { tone: "ok", label: "Connected", hint: "Linked to this account." },
  expired: { tone: "bad", label: "Connection failed", hint: "The server rejected this browser's connection (it was revoked or expired). Reconnect to continue." },
  subscription_required: { tone: "warn", label: "Subscription access unavailable", hint: "Connected, but the account has no eligible active plan. Settings still work; applying features need a plan." },
};

const REASONS: Record<string, string> = {
  no_subscription: "You don't have an active plan yet.",
  expired: "Your plan has ended.",
  cancelled: "Your plan was cancelled and its paid period is over.",
  trial_ended: "Your free trial has ended. The extension works again once your plan is paid.",
  payment_failed: "The last payment did not go through.",
  plan_not_eligible: "Your current plan does not include the extension.",
};

export function ExtensionPanelBody() {
  const ext = useExtension();
  const { data: view, isError, reload, save, saver, pending } = useExtSettings();
  const [testing, setTesting] = useState(false);
  const [confirmOff, setConfirmOff] = useState(false);
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();

  const conn = CONNECTION[ext.status] ?? CONNECTION.checking;
  const test = async () => {
    setTesting(true);
    try { await Promise.allSettled([ext.refresh(), reload()]); toast.success("Connection checked"); } finally { setTesting(false); }
  };
  const doConnect = async () => { setBusy(true); try { await ext.connect(); await reload(); } finally { setBusy(false); } };
  const doDisconnect = async () => {
    setBusy(true);
    try { await ext.disconnect(); await qc.invalidateQueries({ queryKey: KEY }); setConfirmOff(false); toast.success("Extension disconnected"); }
    catch (e) { toast.error(errorMessage(e, "Could not disconnect")); } finally { setBusy(false); }
  };
  const resetPrefs = async () => {
    const { extApi: api } = await import("@/lib/api");
    await saver.run(() => api.resetSettings().then(() => reload()));
  };

  return (
    <div>
      <SettingCard anchor="ext-connection" title="Connection" description="The state of this browser's link to your Applivo account, as reported by the extension and the server.">
        <SettingRow label="Status" description={conn.hint}>
          <StatusDot tone={conn.tone} label={conn.label} />
        </SettingRow>
        <SettingRow label="Linked account" description="The account the extension acts for.">
          <span className="text-[13px] text-zinc-200">{ext.info?.email || ext.info?.name || (ext.status === "connected" ? "This account" : "—")}</span>
        </SettingRow>
        <SettingRow label="Extension version">
          <span className="text-[13px] tabular-nums text-zinc-200">{ext.info?.version ? `v${ext.info.version}` : "Unknown"}</span>
        </SettingRow>
        <SettingRow label="Last activity" description={view ? `${view.connection.devices} browser${view.connection.devices === 1 ? "" : "s"} linked. Last tracked application: ${ago(view.last_tracked_at)}.` : isError ? "Could not load activity from the server." : "Loading…"}>
          <span className="text-[13px] text-zinc-200">{view ? ago(view.connection.last_seen_at) : "—"}</span>
        </SettingRow>
        <div className="flex flex-wrap gap-2 pt-3">
          <button type="button" onClick={() => void test()} disabled={testing} className={buttonCls}>
            {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} Test connection
          </button>
          {(ext.status === "disconnected" || ext.status === "expired") && (
            <button type="button" onClick={() => void doConnect()} disabled={busy} className={buttonCls}>{busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} {ext.status === "expired" ? "Reconnect" : "Connect"}</button>
          )}
          {(ext.status === "connected" || ext.status === "subscription_required" || ext.status === "expired") && (
            <button type="button" onClick={() => setConfirmOff(true)} className={buttonCls}>Disconnect</button>
          )}
        </div>
      </SettingCard>

      <SettingCard anchor="ext-behaviour" title="Assistant and tracking" description="These are saved to your account and read by the extension, so the popup, the floating assistant and this page always agree.">
        <ExtPrefRows />
      </SettingCard>

      <SettingCard anchor="ext-sites" title="Supported sites" description="The assistant stays quiet on sites you turn off. Runs you start from Applivo are not affected.">
        {view ? view.platforms.map((p) => (
          <SettingRow key={p.id} anchor={`ext-site-${p.id}`} label={p.name} description="Tested on sample pages only; not verified on the live site.">
            <Toggle checked={view.settings.platforms[p.id] !== false} onChange={(v) => void save({ platforms: { [p.id]: v } })} label={`${p.name} enabled`} disabled={pending} />
          </SettingRow>
        )) : <div className="h-24 animate-pulse rounded-lg bg-white/[0.04]" />}
        <p className="pt-3 text-[12px] text-zinc-500">Adapter health: the extension does not report per-site errors to Applivo yet, so none is shown.</p>
      </SettingCard>

      <SettingCard anchor="ext-access" title="Plan and access" description="Access is decided by your plan on the server. Nothing on this page can grant or remove it.">
        {view ? (
          <SettingRow
            label={view.entitlement.entitled ? `Extension access active${view.entitlement.plan ? ` · ${view.entitlement.plan.charAt(0) + view.entitlement.plan.slice(1).toLowerCase()}` : ""}` : "Extension access unavailable"}
            description={view.entitlement.entitled
              ? (view.entitlement.ends_at ? `Current period ends ${new Date(view.entitlement.ends_at).toLocaleDateString()}.` : "Verified against your account.")
              : `${REASONS[view.entitlement.reason] || "An eligible active plan is required."} You can still sign in, change settings and renew.`}
          >
            <Link href="/subscription?return_to=%2Fsettings%3Ftab%3Dextension" className={buttonCls}>{view.entitlement.entitled ? "Manage plan" : "View plans"}</Link>
          </SettingRow>
        ) : <div className="h-14 animate-pulse rounded-lg bg-white/[0.04]" />}
      </SettingCard>

      <SettingCard anchor="ext-reset" title="Reset" description="Put every extension preference back to its default (everything on).">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => void resetPrefs()} disabled={saver.busy} className={buttonCls}>Reset extension preferences</button>
          <SaveHint state={saver.state} error={saver.error} />
        </div>
      </SettingCard>

      <ConfirmDialog
        open={confirmOff} onOpenChange={setConfirmOff} busy={busy} destructive
        title="Disconnect the extension?"
        description="This browser stops acting for your account and its access is revoked on the server. You can reconnect at any time."
        confirmLabel="Disconnect" onConfirm={() => void doDisconnect()}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { adminCommsApi, type AdminCampaign, type CommCategory } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";

const CATEGORIES: { value: CommCategory; label: string; hint: string }[] = [
  { value: "announcement", label: "Announcement", hint: "Opt-in required" },
  { value: "newsletter", label: "Newsletter", hint: "Opt-in required" },
  { value: "promo", label: "Promotion", hint: "Opt-in required" },
  { value: "service_notice", label: "Service notice", hint: "Default on; for outages / changes" },
];

type Preview = Awaited<ReturnType<typeof adminCommsApi.preview>>["data"];
type Status = Awaited<ReturnType<typeof adminCommsApi.status>>["data"];
type Progress = Awaited<ReturnType<typeof adminCommsApi.progress>>["data"];

const PLAN_CHOICES = [["STARTER", "Starter"], ["PRO", "Pro"], ["PREMIUM", "Premium"], ["none", "No plan"]] as const;

const field = "w-full rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] px-3 py-2 text-[13px] text-white placeholder:text-zinc-500 focus:outline-none";
const btn = "h-8 px-3 rounded-lg text-[12px] font-medium border border-[var(--app-border-strong)] text-zinc-200 hover:bg-white/[0.05] disabled:opacity-50";
const btnPrimary = "h-8 px-3 rounded-lg text-[12px] font-semibold bg-white text-black hover:bg-zinc-200 disabled:opacity-50";

export function Communications() {
  const statusQ = useQuery({ queryKey: ["admin-comms-status"], queryFn: () => adminCommsApi.status().then((r) => r.data) });
  const listQ = useQuery({ queryKey: ["admin-comms-campaigns"], queryFn: () => adminCommsApi.list().then((r) => r.data) });
  const status: Status | undefined = statusQ.data;
  const campaigns: AdminCampaign[] = listQ.data ?? [];
  const [selected, setSelected] = useState<AdminCampaign | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ category: "announcement" as CommCategory, title: "", subject: "", body_text: "", email: true, telegram: false, plans: [] as string[] });

  const load = async () => {
    await Promise.all([statusQ.refetch(), listQ.refetch()]);
  };

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); } catch (e) { toast.error(getErrorMessage(e, "Request failed")); } finally { setBusy(false); }
  };

  const channels = [form.email && "email", form.telegram && "telegram"].filter(Boolean) as string[];

  const saveDraft = () => run(async () => {
    const audience_filter = { plans: form.plans, verified_only: true };
    const r = await adminCommsApi.create({ category: form.category, title: form.title, subject: form.subject, body_text: form.body_text, channels, audience_filter });
    setSelected(r.data); setPreview(null); setProgress(null);
    await load();
    toast.success("Draft saved");
  });

  const doPreview = () => selected && run(async () => {
    const r = await adminCommsApi.preview(selected.id);
    setPreview(r.data);
    await load();
  });

  const doConfirm = () => selected && preview && run(async () => {
    if (!window.confirm(`Send to ${preview.counts.total_messages} recipients (${preview.counts.email} email, ${preview.counts.telegram} Telegram)? This cannot be undone.`)) return;
    await adminCommsApi.confirm(selected.id, preview.confirm_hash);
    toast.success("Queued for dispatch");
    setPreview(null);
    await refreshProgress(selected.id);
    await load();
  });

  const refreshProgress = async (id: string) => {
    const r = await adminCommsApi.progress(id);
    setProgress(r.data);
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-[length:var(--fs-title)] font-normal text-white">Communications</h1>
        <p className="text-[12px] text-zinc-400 mt-0.5">Announcements, newsletters, promotions and service notices. You only ever see counts, never addresses.</p>
      </div>

      {(statusQ.isError || listQ.isError) && (
        <p role="alert" className="text-[12px] text-rose-300">{getErrorMessage(statusQ.error ?? listQ.error, "Could not load communications")}</p>
      )}

      {status && (
        <div className="rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-card)] p-3 text-[12px] text-zinc-300 space-y-1">
          <div>Environment: <b className="text-white">{status.environment}</b> · Email provider: <b className="text-white">{status.email_provider}</b> · Telegram: <b className="text-white">{status.telegram_ready ? "ready" : "not configured"}</b></div>
          <div className={status.bulk_send_enabled ? "text-amber-300" : "text-zinc-400"}>
            {status.bulk_send_enabled ? "Campaign sending is ENABLED." : "Campaign sending is DISABLED on this server (COMMS_BULK_SEND_ENABLED). You can draft and preview, not send."}
            {status.dev_allowlist_only && " Non-production: only allow-listed recipients receive anything."}
          </div>
          {status.config_issues.map((i) => <div key={i} className="text-amber-300 flex items-center gap-1.5"><AlertTriangle className="w-3 h-3 shrink-0" />{i}</div>)}
        </div>
      )}

      <section className="rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-card)] p-4 space-y-3">
        <h2 className="text-[13px] font-semibold text-white">New campaign</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <select className={field} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as CommCategory })}>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label} — {c.hint}</option>)}
          </select>
          <input className={field} placeholder="Internal title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <input className={field} placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        <textarea className={field + " min-h-[140px]"} placeholder="Plain text body. Blank line = new paragraph. Links must start with https://. No HTML." value={form.body_text} onChange={(e) => setForm({ ...form, body_text: e.target.value })} />
        <div className="flex flex-wrap items-center gap-4 text-[12px] text-zinc-300">
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.email} onChange={(e) => setForm({ ...form, email: e.target.checked })} />Email</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.telegram} onChange={(e) => setForm({ ...form, telegram: e.target.checked })} />Telegram</label>
          <fieldset className="flex flex-wrap items-center gap-3 sm:ml-2 sm:pl-4 sm:border-l sm:border-[var(--app-border-strong)]">
            <legend className="sr-only">Audience plans</legend>
            <span className="text-zinc-500">{form.plans.length ? "Only:" : "Everyone, or only:"}</span>
            {PLAN_CHOICES.map(([value, label]) => (
              <label key={value} className="flex items-center gap-1.5">
                <input type="checkbox" checked={form.plans.includes(value)} onChange={(e) => setForm({ ...form, plans: e.target.checked ? [...form.plans, value] : form.plans.filter((p) => p !== value) })} />
                {label}
              </label>
            ))}
          </fieldset>
        </div>
        <button className={btnPrimary} disabled={busy || !form.title || !form.subject || !form.body_text || channels.length === 0} onClick={saveDraft}>
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save draft"}
        </button>
      </section>

      {selected && (
        <section className="rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-card)] p-4 space-y-3">
          <h2 className="text-[13px] font-semibold text-white">{selected.title} <span className="text-zinc-500 font-normal">· {selected.status}</span></h2>
          <div className="flex flex-wrap gap-2">
            <button className={btn} disabled={busy} onClick={doPreview}>Preview audience &amp; message</button>
            <button className={btn} disabled={busy} onClick={() => run(async () => { await adminCommsApi.testSend(selected.id); toast.success("Test email queued to your own address"); })}>Send test to me</button>
            <button className={btnPrimary} disabled={busy || !preview || !status?.bulk_send_enabled} onClick={doConfirm}>Confirm &amp; send</button>
            <button className={btn} disabled={busy} onClick={() => { if (window.confirm(`Cancel the campaign "${selected.title}"?`)) void run(async () => { await adminCommsApi.cancel(selected.id); await load(); toast.success("Cancelled"); }); }}>Cancel</button>
            <button className={btn} disabled={busy} onClick={() => run(async () => { await refreshProgress(selected.id); })}>Refresh progress</button>
            <button className={btn} disabled={busy} onClick={() => run(async () => { const r = await adminCommsApi.retry(selected.id); toast.success(`${r.data.requeued} failed message(s) re-queued`); await refreshProgress(selected.id); })}>Retry failed only</button>
          </div>
          {preview && (
            <div className="text-[12px] text-zinc-300 space-y-2">
              <div>Audience: <b className="text-white">{preview.counts.email}</b> email · <b className="text-white">{preview.counts.telegram}</b> Telegram (of {String(preview.counts.matching_users)} matching users). Excluded without consent / suppressed / unlinked are not counted.</div>
              <iframe title="Email preview" sandbox="" srcDoc={preview.rendered.html} className="w-full h-72 rounded-lg bg-white" />
            </div>
          )}
          {progress && (
            <div className="text-[12px] text-zinc-300 space-y-1">
              <div>Status <b className="text-white">{progress.status}</b> · {progress.done}/{progress.total} finished</div>
              {Object.entries(progress.by_channel).map(([ch, counts]) => (
                <div key={ch}>{ch}: {Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(" · ") || "—"}</div>
              ))}
              <div className="text-zinc-500">{progress.note}</div>
              {progress.failures.length > 0 && (
                <ul className="text-amber-300">{progress.failures.slice(0, 20).map((f) => <li key={f.recipient_id}>{f.channel} · {f.status} · {f.error ?? "no detail"}</li>)}</ul>
              )}
            </div>
          )}
        </section>
      )}

      <section className="space-y-2">
        <h2 className="text-[13px] font-semibold text-white">Campaigns</h2>
        {listQ.isSuccess && campaigns.length === 0 && <p className="text-[12px] text-zinc-500">None yet.</p>}
        {campaigns.map((c) => (
          <button key={c.id} onClick={() => { setSelected(c); setPreview(null); setProgress(null); }} className="w-full text-left rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-card)] p-3 hover:bg-[var(--app-nested)]">
            <div className="text-[13px] text-white">{c.title}</div>
            <div className="text-[11px] text-zinc-400">{c.category} · {c.channels.join(", ")} · {c.status}</div>
          </button>
        ))}
      </section>
    </div>
  );
}

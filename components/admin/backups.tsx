"use client";
import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown, Minus, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { PageHeader } from "./ui/page-header";
import { KpiStrip } from "./ui/kpi-strip";
import { ConfirmDialog } from "./ui/confirm-dialog";
import { Pill } from "./billing/shared";

type Kind = "backup" | "check";
interface Stage { name: string; status: string; at: number; bytes: string }
interface Run {
  id: string; kind: Kind; trigger: "schedule" | "admin" | "deploy"; status: "requested" | "running" | "ok" | "failed";
  requested_at: string | null; started_at: string | null; finished_at: string | null; seconds: number | null;
  details: { stages?: Stage[]; stamp?: string; database_bytes?: string; files_bytes?: string; settings_bytes?: string; encrypted?: string; copied?: string }; message: string | null;
}
interface Copy { kept: "daily" | "weekly" | "monthly"; made: string; bytes: number; complete: boolean; settings: boolean }
interface Schedule { interval_hours: number; start_minute: number; keep_days: number; keep_weeks: number; keep_months: number; next_run_at: string | null; intervals: number[] }
export interface BackupStatus {
  installed: boolean; online: boolean; runner_seen_at: string | null; problems: { code: string; severity: "critical" | "warning"; text: string }[];
  setup: { key: string; label: string; ok: boolean }[]; schedule: Schedule; last_backup: Run | null; last_attempt: Run | null; last_check: Run | null; alerts: { ok_at: string | null; failed_at: string | null }; busy: boolean; runs: Run[];
  drive: { copies: Copy[]; bytes: number; free_bytes: number | null; seen_at: string | null; oldest: string | null; newest: string | null };
}

const KEY = ["admin-backups"];
const size = (n: number) => (n >= 1e12 ? `${(n / 1e12).toFixed(1)} TB` : n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);
const when = (iso: string | null | undefined) => (iso ? new Date(/Z|[+-]\d\d:\d\d$/.test(iso) ? iso : `${iso}Z`).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "—");
const ago = (iso: string | null | undefined) => {
  if (!iso) return "never";
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`;
};
/** The server counts minutes of the day in UTC; people type their own clock. */
const shift = (minute: number, by: number) => (((minute + by) % 1440) + 1440) % 1440;
export const toClock = (utc: number, offset = new Date().getTimezoneOffset()) => {
  const m = shift(utc, -offset);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
export const toUtcMinute = (clock: string, offset = new Date().getTimezoneOffset()) => {
  const [h, m] = clock.split(":").map(Number);
  return shift(h * 60 + m, offset);
};

const took = (s: number | null) => (s === null ? "" : s < 90 ? `${s} s` : `${Math.round(s / 60)} min`);
const clock = (at: number) => new Date(at * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

/** Each step the server reported. A step that is not here did not happen: the run stopped before it. */
const STEP: Record<Kind, Record<string, string>> = {
  backup: { database: "Database", files: "Files", settings: "Server settings (.env)", encryption: "Encrypted and opened again", copy: "Copied to Google Drive", signal: "Signal to the outside check" },
  check: { find: "Backup found", checksums: "Checksums compared", restore: "Restored into an empty database", records: "Records counted and compared", files: "Files compared one by one", settings: "Server settings with ENCRYPTION_KEY" },
};
const RESULT: Record<string, string> = { done: "Done", verified: "Verified", sent: "Sent", failed: "Failed", skipped: "Not set up" };

const KIND: Record<Kind, string> = { backup: "Backup", check: "Restore test" };
const BY: Record<Run["trigger"], string> = { schedule: "by schedule", admin: "by an admin", deploy: "before an update" };
const KEPT: [Copy["kept"], string, keyof Schedule][] = [["daily", "Daily", "keep_days"], ["weekly", "Weekly", "keep_weeks"], ["monthly", "Monthly", "keep_months"]];
const INCLUDED = [
  ["Database", "Accounts, subscriptions, payments, jobs, applications, chats, settings"],
  ["Files", "Resumes, cover letters, invoices, recordings"],
  ["Server settings", "The .env file with all keys, only ever encrypted"],
];
const card = "rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] p-3.5";
const heading = "text-[13px] font-semibold text-white mb-2.5";
const dim = "text-[11px] text-[var(--app-text-dim)]";

function StatusPill({ run }: { run: Run }) {
  return run.status === "ok" ? <Pill tone="success">Done</Pill> : run.status === "failed" ? <Pill tone="danger">Failed</Pill>
    : <Pill tone="info">{run.status === "running" ? "Running" : "Waiting"}</Pill>;
}

function Steps({ run }: { run: Run }) {
  const stages = run.details.stages ?? [];
  if (!stages.length) return <p className={dim}>The server reported no steps for this run.</p>;
  return (
    <ol className="space-y-1.5" aria-label="Steps">{stages.map((s) => {
      const Icon = s.status === "failed" ? X : s.status === "skipped" ? Minus : Check;
      return (
        <li key={s.name} className="grid grid-cols-[16px_1fr_auto] items-center gap-x-2 text-[12px] text-zinc-200 sm:grid-cols-[16px_1fr_90px_90px_80px]">
          <Icon className={`h-3.5 w-3.5 ${s.status === "failed" ? "text-rose-300" : s.status === "skipped" ? "text-zinc-500" : ""}`} />
          <span>{STEP[run.kind][s.name] ?? s.name}</span><span className={`${dim} tabular-nums`}>{clock(s.at)}</span>
          <span className={`${dim} col-start-2 tabular-nums sm:col-start-auto`}>{s.bytes ? size(Number(s.bytes)) : ""}</span><span className={dim}>{RESULT[s.status] ?? s.status}</span>
        </li>);
    })}</ol>
  );
}

function RunRow({ run }: { run: Run }) {
  const [open, setOpen] = useState(false);
  const d = run.details;
  const bytes = Number(d.database_bytes ?? 0) + Number(d.files_bytes ?? 0) + Number(d.settings_bytes ?? 0);
  const finished = run.status === "ok" || run.status === "failed";
  return (
    <li className="py-2">
      <button type="button" disabled={!finished} aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 text-left text-[12px] text-zinc-200">
        <StatusPill run={run} /><span className="w-24">{KIND[run.kind]}</span><span className={`${dim} w-28`}>{BY[run.trigger]}</span>
        <span className={`${dim} w-44`}>{when(run.finished_at ?? run.started_at ?? run.requested_at)}</span><span className={`${dim} w-14 tabular-nums`}>{took(run.seconds)}</span>
        <span className={dim}>{bytes > 0 && `${size(bytes)}${d.encrypted === "1" ? " · encrypted" : " · NOT encrypted"}${d.copied === "1" ? " · in the Drive" : " · only on the server"}`}</span>
        {finished && <ChevronDown className={`ml-auto h-3.5 w-3.5 text-zinc-500 transition-transform ${open ? "rotate-180" : ""}`} />}
      </button>
      {run.message && run.status === "failed" && <p className={`${dim} mt-1 break-words`}>{run.message}</p>}
      {open && (
        <div className="mt-2 rounded-lg border border-[var(--app-border)] bg-[var(--app-nested)] p-3 space-y-2">
          <Steps run={run} />
          {run.message && run.status === "ok" && <p className={`${dim} break-words`}>{run.message}</p>}
          <p className={`${dim} break-all`}>{d.stamp ? `Backup ${d.stamp} (UTC) · ` : ""}Run {run.id}</p>
        </div>
      )}
    </li>
  );
}

export function Backups() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: KEY, queryFn: () => api.get<BackupStatus>("/admin/backups").then((r) => r.data),
    refetchInterval: (query) => (query.state.data?.busy ? 5_000 : 30_000),
  });
  const ask = useMutation({
    mutationFn: (kind: Kind) => api.post("/admin/backups/run", { kind }),
    onSuccess: (_r, kind) => toast.success(kind === "backup" ? "The server starts the backup within a minute." : "The server starts the restore test within a minute."),
    onError: (e) => toast.error(getErrorMessage(e, "That could not be requested")), onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  });
  const s = q.data;
  const blocked = !s?.online || s.busy || ask.isPending;
  const critical = s?.problems.some((p) => p.severity === "critical");
  return (
    <div className="space-y-3">
      <PageHeader title="Backups" description="Encrypted copies of everything, kept in Google Drive" className="mb-0"
        toolbar={<>
          <button disabled={blocked || !s?.last_backup} onClick={() => ask.mutate("check")} className="app-btn disabled:opacity-50">Test a restore</button>
          <button disabled={blocked} onClick={() => ask.mutate("backup")} className="app-btn app-btn-accent disabled:opacity-50">{s?.busy ? "Working…" : "Back up now"}</button>
        </>} />
      {q.isError && <p className="text-[12px] text-rose-300">{getErrorMessage(q.error, "Could not load the backups")}</p>}
      {q.isLoading && <div className={`${card} h-24 animate-pulse`} />}
      {s && (
        <>
          <KpiStrip columns={4} items={[
            { label: "Status", value: !s.installed ? "Not set up" : critical ? "Needs attention" : "Protected", tone: critical ? "bad" : s.problems.length ? "warn" : "good",
              sub: s.installed ? `server program: ${s.online ? "running" : `silent since ${ago(s.runner_seen_at)}`}` : "nothing is being saved on this server" },
            { label: "Last backup", value: ago(s.last_backup?.finished_at), tone: s.last_attempt?.status === "failed" ? "bad" : undefined,
              sub: s.last_attempt?.status === "failed" ? `a later try failed ${ago(s.last_attempt.finished_at)}` : s.schedule.next_run_at ? `next: ${when(s.schedule.next_run_at)}` : "no backup planned" },
            { label: "Restore test", value: !s.last_check ? "Never run" : s.last_check.status === "ok" ? "Passed" : "Failed", tone: s.last_check?.status === "failed" ? "bad" : s.last_check ? "good" : undefined,
              sub: s.last_check ? `${ago(s.last_check.finished_at)}, took ${took(s.last_check.seconds)}` : s.installed ? "runs every week by itself" : "starts with the set-up" },
            { label: "In Google Drive", value: s.drive.copies.length ? size(s.drive.bytes) : "Empty", sub: s.drive.free_bytes !== null ? `${size(s.drive.free_bytes)} free` : s.drive.seen_at ? `read ${ago(s.drive.seen_at)}` : "not read yet" },
          ]} />

          {s.problems.length > 0 && (
            <ul className={`${card} space-y-1.5`} aria-label="Problems">
              {s.problems.map((p) => (
                <li key={p.code} className="flex items-start gap-2 text-[12px] text-zinc-200"><Pill tone={p.severity === "critical" ? "danger" : "warning"}>{p.severity === "critical" ? "Important" : "Check"}</Pill><span className="pt-px">{p.text}</span></li>
              ))}
              {!s.installed && <li className={dim}>Set it up on the server: docs/operations/google-drive-backup.md</li>}
            </ul>
          )}

          <div className="grid gap-3 lg:grid-cols-2">
            <div className={card}>
              <h3 className={heading}>What is saved</h3>
              <ul className="space-y-2">{INCLUDED.map(([name, text]) => <li key={name} className="text-[12px] text-zinc-200">{name}<div className={dim}>{text}</div></li>)}</ul>
              <h3 className={`${heading} mt-4`}>Set up on the server</h3>
              <ul className="space-y-1.5">{s.setup.map((x) => (
                <li key={x.key} className="flex items-center gap-2 text-[12px] text-zinc-200">{x.ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5 text-zinc-500" />}{x.label}{!x.ok && <span className={dim}>missing</span>}</li>))}</ul>
              <h3 className={`${heading} mt-4`}>Proof</h3>
              <dl className="grid grid-cols-[130px_1fr] gap-x-3 gap-y-1.5 text-[12px]">{proof(s).map(([name, text]) => (
                <React.Fragment key={name}><dt className="text-[var(--app-text-dim)]">{name}</dt><dd className="text-zinc-200">{text}</dd></React.Fragment>))}</dl>
            </div>
            <ScheduleForm key={JSON.stringify({ ...s.schedule, next_run_at: null })} schedule={s.schedule} installed={s.installed} />
          </div>

          <div className={card}>
            <h3 className={heading}>Copies in Google Drive</h3>
            {s.drive.oldest && <p className={`${dim} -mt-1.5 mb-3`}>You can go back to any of these, the oldest from {when(s.drive.oldest)}.</p>}
            {s.drive.copies.length === 0 ? <p className={dim}>{s.drive.seen_at ? "The Drive is empty." : "The Drive has not been read yet."}</p> : (
              <div className="grid gap-4 md:grid-cols-3">{KEPT.map(([kept, name, keep]) => {
                const rows = s.drive.copies.filter((c) => c.kept === kept);
                return (
                  <div key={kept}>
                    <div className={`${dim} mb-1.5`}>{name} · {rows.length} kept, up to {s.schedule[keep] as number}{kept === "daily" ? " days" : ""}</div>
                    <ul className="space-y-1">{rows.map((c) => (
                      <li key={c.made} className="flex items-center justify-between gap-2 text-[12px] text-zinc-200"><span>{when(c.made)}</span><span className="flex items-center gap-1.5 tabular-nums text-zinc-400">{!c.complete && <Pill tone="warning">incomplete</Pill>}{size(c.bytes)}</span></li>))}</ul>
                  </div>);
              })}</div>
            )}
          </div>

          <div className={card}>
            <h3 className={heading}>History</h3>
            {s.runs.length === 0 ? <p className={dim}>Nothing has run yet.</p> : (
              <ul className="divide-y divide-[var(--app-border)]">{s.runs.map((r) => <RunRow key={r.id} run={r} />)}</ul>
            )}
          </div>

          <p className={dim}>Restoring and deleting are not possible from here on purpose: somebody who gets into this website must not be able to reach the copies. The steps for a restore are in docs/operations/google-drive-backup.md.
            The passphrase is not stored anywhere in Applivo. Without it no backup can be opened.
            Warnings do not depend on this page: Telegram messages and the outside check come from the server itself, also when Applivo is down.</p>
        </>
      )}
    </div>
  );
}

/** Only what the server really reported, with its time. */
function proof(s: BackupStatus): [string, string][] {
  const step = (name: string) => s.last_backup?.details.stages?.find((x) => x.name === name);
  const at = (x: Stage | undefined, good: string) => (x && x.status !== "failed" && x.status !== "skipped" ? `${good} ${ago(new Date(x.at * 1000).toISOString())}` : "not yet");
  const { ok_at, failed_at } = s.alerts;
  return [
    ["Server program", s.runner_seen_at ? `last sign of life ${ago(s.runner_seen_at)}` : "never seen"],
    ["Encryption", at(step("encryption"), "AES-256, opened again with the passphrase")],
    ["Google Drive", at(step("copy"), "upload compared with Google's checksum")],
    ["Telegram", failed_at && (!ok_at || failed_at > ok_at) ? `last message FAILED ${ago(failed_at)}` : ok_at ? `last message accepted ${ago(ok_at)}` : "no message sent yet"],
    ["Outside check", at(step("signal"), "last signal sent")],
  ];
}

function ScheduleForm({ schedule, installed }: { schedule: Schedule; installed: boolean }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ interval_hours: schedule.interval_hours, clock: toClock(schedule.start_minute), keep_days: schedule.keep_days, keep_weeks: schedule.keep_weeks, keep_months: schedule.keep_months });
  const [confirm, setConfirm] = useState(false);
  const wanted = { interval_hours: form.interval_hours, start_minute: toUtcMinute(form.clock || "02:00"), keep_days: form.keep_days, keep_weeks: form.keep_weeks, keep_months: form.keep_months };
  const changed = (Object.keys(wanted) as (keyof typeof wanted)[]).some((k) => wanted[k] !== schedule[k]);
  const fewer = wanted.keep_days < schedule.keep_days || wanted.keep_weeks < schedule.keep_weeks || wanted.keep_months < schedule.keep_months;
  const save = useMutation({
    mutationFn: (reason: string) => api.put("/admin/backups/schedule", { ...wanted, reason }),
    onSuccess: () => { toast.success("Saved. The server uses it from the next minute on."); setConfirm(false); },
    onError: (e) => toast.error(getErrorMessage(e, "Could not save")), onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  });
  const field = "h-8 w-28 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] px-2 text-[12px] text-white";
  const row = "flex items-center justify-between gap-3 text-[12px] text-zinc-200";
  const count = (key: "keep_days" | "keep_weeks" | "keep_months", text: string, min: number, max: number) => (
    <label className={row}>{text}<input type="number" min={min} max={max} value={form[key]} onChange={(e) => setForm({ ...form, [key]: Math.min(max, Math.max(min, Number(e.target.value) || min)) })} className={field} /></label>
  );
  return (
    <div className={card}>
      <h3 className={heading}>{installed ? "Schedule" : "Planned schedule"}</h3>
      {!installed && <p className={`${dim} -mt-1.5 mb-3`}>Not active yet. It starts when the backups are set up on the server.</p>}
      <div className="space-y-2.5">
        <label className={row}>How often
          <select value={form.interval_hours} onChange={(e) => setForm({ ...form, interval_hours: Number(e.target.value) })} className={field}>
            {schedule.intervals.map((h) => <option key={h} value={h}>{h === 24 ? "Once a day" : h === 1 ? "Every hour" : `Every ${h} hours`}</option>)}
          </select></label>
        <label className={row}>{form.interval_hours === 24 ? "At (your time)" : "Counted from (your time)"}<input type="time" value={form.clock} onChange={(e) => setForm({ ...form, clock: e.target.value })} className={field} /></label>
        {count("keep_days", "Daily copies: days", 3, 31)}
        {count("keep_weeks", "Weekly copies", 2, 12)}
        {count("keep_months", "Monthly copies", 3, 36)}
      </div>
      <p className={`${dim} mt-2.5`}>If the server is lost, at most the last {form.interval_hours === 1 ? "hour" : `${form.interval_hours} hours`} of work {form.interval_hours === 1 ? "is" : "are"} gone.</p>
      <button disabled={!changed} onClick={() => setConfirm(true)} className="app-btn mt-3 disabled:opacity-50">Save schedule</button>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} onConfirm={async (reason) => { await save.mutateAsync(reason).catch(() => undefined); }} title="Change the backup schedule?" confirmLabel="Save" requireReason
        description={fewer ? "You keep fewer copies than now. The older ones are removed from Google Drive after the next backup." : "The server uses the new schedule from the next minute on."} destructive={fewer} />
    </div>
  );
}

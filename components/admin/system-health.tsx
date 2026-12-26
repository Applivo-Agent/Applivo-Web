"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Loader2, RefreshCw, HeartPulse, Clock, Database, Zap, Cpu, KeyRound, DollarSign,
  ChevronDown, FolderClosed, Server, Box, Archive, Globe, Plug, Cloud, Send, Mail,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { MiniSparkline } from "./ui/kpi-strip";
import { StatusChip, type StatusTone } from "./ui/status-chip";
import { healthHistoryQuery, healthIncidentsQuery, healthQuery } from "./queries";

type Status = "healthy" | "degraded" | "down" | "unknown" | "not_configured";
interface Metric { label: string; value: string | number | null; unit: string }
interface Component {
  key: string; name: string; group: "core" | "server" | "outside"; critical: boolean; why: string; every: number;
  status: Status; detail: string; latency_ms: number | null; duration_ms: number; checked_at: string;
  metrics?: Metric[]; trend?: { label: string; value: number | null; unit: string }; link?: string;
  workers?: string[]; providers?: string[]; last_success?: string | null; last_confirmed_payment?: string | null;
}
export interface Health {
  overall: "healthy" | "degraded" | "critical" | "unknown"; checked_at: string | null; components: Component[]; unverified: string[];
}
interface Incident {
  id: string; component: string; name: string; severity: "critical" | "warning"; status: string; summary: string; first_seen_at: string; last_seen_at: string;
  resolved_at: string | null; alert: string | null; alerted_at: string | null; recovery_alert: string | null;
}
export interface Incidents { active: Incident[]; recent: Incident[]; last_recorded_at: string | null; watching: boolean }
interface History { available_percent: number | null; points: { at: string; status: Status; value: number | null; duration_ms: number | null }[] }

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  postgresql: Database, storage: FolderClosed, redis: Zap, workers: Cpu, beat: Clock, queue: HeartPulse, ai: KeyRound, razorpay: DollarSign,
  server: Server, containers: Box, backups: Archive, website: Globe, public_api: Plug, drive: Cloud, telegram: Send, email: Mail,
};
const GROUPS: [Component["group"], string][] = [["core", "Application"], ["server", "Server and backups"], ["outside", "Seen from outside"]];
const CHIP: Record<Status, { tone: StatusTone; label: string; dot: boolean }> = {
  healthy: { tone: "success", label: "Healthy", dot: true }, degraded: { tone: "warning", label: "Degraded", dot: true }, down: { tone: "danger", label: "Unhealthy", dot: true },
  unknown: { tone: "neutral", label: "Unknown", dot: true }, not_configured: { tone: "neutral", label: "Not configured", dot: false },
};
const BANNER: Record<Health["overall"], [string, string]> = {
  healthy: ["bg-emerald-500/[0.04] border-emerald-500/20 text-emerald-300", "bg-emerald-400"],
  degraded: ["bg-amber-500/[0.06] border-amber-500/20 text-amber-300", "bg-amber-400"],
  critical: ["bg-rose-500/[0.06] border-rose-500/20 text-rose-300", "bg-rose-400"],
  unknown: ["bg-white/[0.03] border-[var(--app-border-strong)] text-zinc-300", "bg-zinc-400"],
};
const ALERT: Record<string, string> = { sent: "Telegram sent", failed: "Telegram failed", no_receiver: "No admin has linked Telegram" };

const when = (v?: string | null) => (v ? new Date(v).toLocaleString() : "never");
const span = (ms: number) => {
  const m = Math.max(0, Math.round(ms / 60000));
  return m < 1 ? "less than a minute" : m < 120 ? `${m} min` : m < 2880 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} days`;
};
const ago = (v?: string | null) => {
  if (!v) return "never";
  const ms = Date.now() - new Date(v).getTime();
  return ms < 60000 ? `${Math.max(0, Math.round(ms / 1000))} s ago` : `${span(ms)} ago`;
};
const bytes = (n: number) => {
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = n < 1 ? 0 : Math.min(4, Math.floor(Math.log(n) / Math.log(1024)));
  return `${(n / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
};
export function show(m: Pick<Metric, "value" | "unit">): string {
  const { value: v, unit } = m;
  if (v === null || v === undefined || v === "") return unit === "time" ? "never" : "unknown";
  if (unit === "time") return when(String(v));
  if (typeof v !== "number") return v;
  if (unit === "bytes") return bytes(v);
  if (unit === "bytes_s") return `${bytes(v)}/s`;
  if (unit === "percent") return `${v}%`;
  if (unit === "usd") return `$${v.toFixed(2)}`;
  return unit === "ms" || unit === "minutes" || unit === "days" ? `${v.toLocaleString()} ${unit === "minutes" ? "min" : unit}` : v.toLocaleString();
}

function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-zinc-500 shrink-0">{label}</span>
      <span className="tabular-nums text-zinc-300 text-right break-words min-w-0">{children}</span>
    </div>
  );
}

/** Loaded only when a card is opened. */
function Trend({ c }: { c: Component }) {
  const q = useQuery(healthHistoryQuery<History>(c.key));
  if (!q.data) return <p className="text-zinc-500">{q.isError ? "The last day could not be loaded." : "Loading the last day…"}</p>;
  const values = q.data.points.map((p) => p.value).filter((v): v is number => v !== null);
  return (
    <div className="space-y-1">
      <Line label="Worked, last 24 h">{q.data.available_percent === null ? "nothing recorded yet" : `${q.data.available_percent}% of checks`}</Line>
      {c.trend && values.length > 1 && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-zinc-500">{c.trend.label}, {show({ value: Math.min(...values), unit: c.trend.unit })} to {show({ value: Math.max(...values), unit: c.trend.unit })}</span>
          <MiniSparkline data={values} />
        </div>
      )}
    </div>
  );
}

function ComponentCard({ c }: { c: Component }) {
  const [open, setOpen] = useState(false);
  const Icon = ICONS[c.key] || HeartPulse;
  const chip = CHIP[c.status];
  return (
    <div className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong)] hover:border-white/10 transition-colors flex flex-col justify-between space-y-3">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-7 w-7 shrink-0 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-white">
              <Icon className="h-3.5 w-3.5" />
            </div>
            <h3 className="text-[13px] font-semibold text-white">{c.name}</h3>
          </div>
          <StatusChip status={c.status} tone={chip.tone} label={chip.label} dot={chip.dot} className="shrink-0" />
        </div>

        <p className="text-[11px] text-zinc-300 leading-normal mb-2.5 break-words">{c.detail || "Operational without warnings"}</p>

        {open && (
          <div className="space-y-1.5 text-[11px] text-zinc-500 pt-2 border-t border-white/[0.04]">
            {(c.metrics ?? []).map((m) => <Line key={m.label} label={m.label}>{show(m)}</Line>)}
            <Line label="Checked every">{c.every < 60 ? `${c.every} s` : `${c.every / 60} min`}</Line>
            <Trend c={c} />
            <p className="pt-1 leading-normal">{c.critical ? "Critical" : "Not critical"}: {c.why}.</p>
            {c.link && <Link href={c.link} className="inline-block text-zinc-300 underline underline-offset-2">Open {c.name}</Link>}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums text-zinc-500 pt-1.5 border-t border-white/[0.03]">
        <span title={when(c.checked_at)}>Checked {ago(c.checked_at)}, took {c.duration_ms} ms</span>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`Details of ${c.name}`} className="flex items-center gap-1 text-zinc-400 hover:text-white">
          Details <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
        </button>
      </div>
    </div>
  );
}

function IncidentRow({ i }: { i: Incident }) {
  const over = i.resolved_at !== null;
  return (
    <li className="py-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
      <StatusChip status={i.severity} tone={over ? "neutral" : i.severity === "critical" ? "danger" : "warning"} label={i.severity === "critical" ? "Critical" : "Warning"} />
      <span className="text-white font-medium">{i.name}</span>
      <span className="text-zinc-300 min-w-0 break-words">{i.summary}</span>
      <span className="text-[11px] text-zinc-500 tabular-nums sm:ml-auto" title={`First seen ${when(i.first_seen_at)}, last seen ${when(i.last_seen_at)}`}>
        {over ? `${when(i.first_seen_at)}, lasted ${span(new Date(i.resolved_at!).getTime() - new Date(i.first_seen_at).getTime())}` : `since ${when(i.first_seen_at)}, last seen ${ago(i.last_seen_at)}`}
        {" · "}{i.alert ? ALERT[i.alert] ?? i.alert : "no message needed"}{i.recovery_alert === "sent" ? ", recovery sent" : ""}
      </span>
    </li>
  );
}

function IncidentList({ data }: { data: Incidents }) {
  const [past, setPast] = useState(false);
  return (
    <section aria-label="Incidents" className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong)]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[13px] font-semibold text-white">Incidents</h2>
        {data.recent.length > 0 && (
          <button type="button" onClick={() => setPast(!past)} aria-expanded={past} className="text-[11px] text-zinc-400 hover:text-white">{past ? "Hide" : "Show"} the last {data.recent.length} solved</button>
        )}
      </div>
      {!data.watching && (
        <p className="mt-1.5 text-[11px] text-amber-300">
          {data.last_recorded_at ? `Nobody is watching: the last automatic check was ${ago(data.last_recorded_at)}. No warnings are sent until the scheduler and workers run again.` : "The automatic watch has not recorded anything yet."}
        </p>
      )}
      {data.active.length ? <ul className="mt-1 divide-y divide-white/[0.04]">{data.active.map((i) => <IncidentRow key={i.id} i={i} />)}</ul> : <p className="mt-1.5 text-[11px] text-zinc-400">No open incidents.</p>}
      {past && <ul className="mt-2 border-t border-white/[0.06] divide-y divide-white/[0.04]">{data.recent.map((i) => <IncidentRow key={i.id} i={i} />)}</ul>}
    </section>
  );
}

export function SystemHealth() {
  const [auto, setAuto] = useState(true);
  const qc = useQueryClient();
  const q = useQuery({ ...healthQuery<Health>(), refetchInterval: auto ? 30_000 : false });
  const incidents = useQuery({ ...healthIncidentsQuery<Incidents>(), refetchInterval: auto ? 30_000 : false });
  const check = useMutation({
    mutationFn: () => api.post<Health>("/admin/health/check").then((r) => r.data),
    onSuccess: (data) => { qc.setQueryData(healthQuery().queryKey, data); incidents.refetch(); },
    onError: (e) => toast.error(getErrorMessage(e, "The check could not be run")),
  });
  const [box, dot] = BANNER[q.data?.overall ?? "unknown"] ?? BANNER.unknown;

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-[16px] font-semibold leading-6 tracking-tight text-white">System Infrastructure Health</h1>
          <p className="mt-0.5 text-[12px] text-zinc-400">
            Real checks of every part. &ldquo;Unknown&rdquo; means nothing has proved it lately; &ldquo;Not configured&rdquo; means nobody set it up.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-[11px] text-zinc-400 cursor-pointer select-none">
            <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="accent-white rounded" />
            <span>Auto-refresh (30s)</span>
          </label>

          <button
            onClick={() => check.mutate()}
            disabled={check.isPending}
            className="flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[var(--app-border-strong)] bg-[var(--app-card)] hover:bg-white/5 text-zinc-300 text-[11px] font-medium transition-colors disabled:opacity-60"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", (q.isFetching || check.isPending) && "animate-spin")} />
            <span>Check Now</span>
          </button>
        </div>
      </div>

      {q.isLoading && (
        <div className="py-16 text-center text-zinc-500">
          <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-zinc-500" />
          <p className="text-[11px]">Executing live infrastructure probes...</p>
        </div>
      )}

      {q.isError && (
        <div role="alert" className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[12px]">
          {getErrorMessage(q.error, "Health check failed. The API server or its database may be unreachable.")}
          {q.data && ` What you see below is old, from ${when(q.data.checked_at)}.`}
        </div>
      )}

      {q.data && (
        <div className="space-y-3">
          {/* Overall Health Status Banner */}
          <div className={cn("flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 rounded-lg border", box)}>
            <div className="flex items-center gap-2.5">
              <span className={cn("h-2.5 w-2.5 rounded-full animate-pulse shrink-0", dot)} />
              <div>
                <span className="text-[13px] font-semibold text-white">Cluster Status: <span className="capitalize">{q.data.overall}</span></span>
                {q.data.unverified.length > 0 && <p className="text-[11px] text-zinc-400">Not verified: {q.data.unverified.join(", ")}</p>}
              </div>
            </div>
            <span className="text-[11px] tabular-nums opacity-80">Probes completed: {when(q.data.checked_at)}</span>
          </div>

          {incidents.data && <IncidentList data={incidents.data} />}
          {incidents.isError && <p className="text-[11px] text-rose-300">The incidents could not be loaded.</p>}

          {/* Component Cards Grid */}
          {GROUPS.map(([group, title]) => {
            const cards = q.data.components.filter((c) => c.group === group);
            return cards.length > 0 && (
              <section key={group} aria-label={title} className="space-y-2">
                <h2 className="text-[13px] font-semibold text-white pt-1">{title}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 items-start">{cards.map((c) => <ComponentCard key={c.key} c={c} />)}</div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

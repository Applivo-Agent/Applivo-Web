"use client";
import { LangfuseLogo } from "@/components/admin/ui/langfuse-logo";
import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { PageHeader } from "../ui/page-header";
import { KpiStrip } from "../ui/kpi-strip";
import { Drawer } from "../ui/drawer";
import { Pill } from "../billing/shared";

interface Status {
  configured: boolean; endpoint_host: string | null; langfuse_keys: boolean; environment: string; exported_total: number;
  last_success_at: string | null; last_attempt_at: string | null; last_error: string | null; cursor: string | null; payload: string;
  langfuse_project_url?: string | null;
}
const ago = (iso: string | null) => {
  if (!iso) return "never";
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`;
};

const BACKENDS: [string, string, string][] = [
  ["Langfuse (EU)", "https://cloud.langfuse.com/api/public/otel/v1/traces", "Native mapping: model, tokens, cost, user, session, errors. Set the two Langfuse keys."],
  ["Langfuse (US)", "https://us.cloud.langfuse.com/api/public/otel/v1/traces", "Same as above, US data region."],
  ["Langfuse (self-hosted)", "https://<your-host>/api/public/otel/v1/traces", "Needs Langfuse v3.22 or newer."],
  ["Grafana Cloud / Tempo", "https://<stack>.grafana.net/otlp/v1/traces", "Use TRACE_EXPORT_HEADERS=Authorization=Basic <token>. Spans carry gen_ai.* attributes."],
  ["SigNoz, Honeycomb, Datadog or New Relic OTLP intake, OTel Collector", "<their OTLP/HTTP traces URL>", "Use TRACE_EXPORT_HEADERS for the API key header they document."],
];

export function TraceExport() {
  const qc = useQueryClient();
  const [help, setHelp] = useState(false);
  const q = useQuery({ queryKey: ["trace-export-status"], queryFn: () => api.get<Status>("/admin/ai/trace-export").then((r) => r.data), refetchInterval: 30_000 });
  const test = useMutation({
    mutationFn: () => api.post<{ ok: boolean; detail: string }>("/admin/ai/trace-export/test").then((r) => r.data),
    onSuccess: (r) => (r.ok ? toast.success("Test span accepted by the backend") : toast.error(`Backend rejected the test: ${r.detail}`)),
    onError: (e) => toast.error(getErrorMessage(e, "Test failed")), onSettled: () => qc.invalidateQueries({ queryKey: ["trace-export-status"] }),
  });
  const run = useMutation({
    mutationFn: () => api.post<{ status: string; exported: number; error?: string }>("/admin/ai/trace-export/run").then((r) => r.data),
    onSuccess: (r) => (r.status === "error" ? toast.error(r.error ?? "Export failed") : toast.success(r.exported ? `Exported ${r.exported} spans` : "Nothing new to export")),
    onError: (e) => toast.error(getErrorMessage(e, "Export failed")), onSettled: () => qc.invalidateQueries({ queryKey: ["trace-export-status"] }),
  });
  const s = q.data;
  return (
    <div className="space-y-3">
      <PageHeader title="Trace export" description="Send every AI request to Langfuse or any OpenTelemetry backend" className="mb-0"
        toolbar={<>
          {s?.langfuse_project_url && <a href={s.langfuse_project_url} target="_blank" rel="noopener noreferrer" className="app-btn inline-flex items-center gap-1.5"><LangfuseLogo className="h-4 w-4" />Open Langfuse</a>}
          <button onClick={() => setHelp(true)} className="app-btn">Setup guide</button>
          <button disabled={!s?.configured || test.isPending} onClick={() => test.mutate()} className="app-btn disabled:opacity-50">{test.isPending ? "Sending…" : "Send test span"}</button>
          <button disabled={!s?.configured || run.isPending} onClick={() => run.mutate()} className="app-btn app-btn-accent disabled:opacity-50">{run.isPending ? "Exporting…" : "Export now"}</button>
        </>} />
      {q.isError && <p className="text-[12px] text-rose-300">{getErrorMessage(q.error, "Could not load status")}</p>}
      {s && (
        <>
          <KpiStrip columns={4} items={[
            { label: "Status", value: s.configured ? "Connected" : "Not configured", tone: s.configured ? (s.last_error ? "warn" : "good") : undefined, sub: s.configured ? `to ${s.endpoint_host}` : "set TRACE_EXPORT_ENDPOINT and keys on the server" },
            { label: "Spans exported", value: s.exported_total.toLocaleString(), sub: `environment: ${s.environment}` },
            { label: "Last success", value: ago(s.last_success_at), sub: s.last_attempt_at ? `last attempt ${ago(s.last_attempt_at)}` : "no attempt yet" },
            { label: "Last error", value: s.last_error ? "Failing" : "None", tone: s.last_error ? "bad" : undefined, sub: s.last_error ?? "delivery is healthy" },
          ]} />
          {!s.configured && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-3.5 py-2.5 text-[12px] text-amber-100">
              Exporting is off. Add the settings from the setup guide to the server environment, restart the backend and scheduler, then press <b>Send test span</b>.
            </div>
          )}
          <div className="rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] p-3.5 text-[12px] text-zinc-300 space-y-1.5">
            <div className="flex items-center gap-2"><Pill tone="info">What is sent</Pill> One trace per request and one span per provider attempt, so retries and fallbacks are visible.</div>
            <p className="text-[var(--app-text-dim)]">{s.payload}. Model, provider, token counts, latency, cost (provider-reported when available, otherwise estimated, labelled), error class, fallback flag, task and endpoint, and an internal user id.
              The exporter runs every two minutes and resumes from where it stopped if the backend is down.</p>
          </div>
        </>
      )}
      <Drawer open={help} onClose={() => setHelp(false)} title="Set up trace export" width="max-w-xl">
        <div className="p-4 space-y-4 text-[12px] text-zinc-300">
          <ol className="list-decimal pl-4 space-y-1.5">
            <li>Create a project in your tracing tool and copy its keys. For Langfuse that is a public key and a secret key.</li>
            <li>Add these to the server <code className="text-zinc-100">.env</code> (never in the browser):
              <pre className="mt-1.5 rounded-lg bg-black/40 p-2.5 text-[11px] leading-5 overflow-x-auto">{`TRACE_EXPORT_ENDPOINT=https://cloud.langfuse.com/api/public/otel/v1/traces
LANGFUSE_PUBLIC_KEY=pk-lf-...
LANGFUSE_SECRET_KEY=sk-lf-...
TRACE_EXPORT_ENVIRONMENT=production`}</pre></li>
            <li>Restart the backend, scheduler and workers, then use <b>Send test span</b> on this page.</li>
          </ol>
          <div>
            <h4 className="text-[13px] font-semibold text-white mb-1.5">Endpoints</h4>
            <ul className="space-y-2">{BACKENDS.map(([n, u, note]) => (
              <li key={n}><div className="text-zinc-100">{n}</div><div className="tabular-nums text-[11px] text-zinc-400 break-all">{u}</div><div className="text-[11px] text-[var(--app-text-dim)]">{note}</div></li>))}</ul>
          </div>
          <p className="text-[11px] text-[var(--app-text-dim)]">Prompts and completions are not stored by Applivo and are never exported. Tracing providers other than the ones above work if they accept OTLP over HTTP with JSON.</p>
        </div>
      </Drawer>
    </div>
  );
}

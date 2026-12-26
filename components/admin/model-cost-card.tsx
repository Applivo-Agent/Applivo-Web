"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { formatAdaptiveUsd } from "./ui/chart-theme";

interface Usage { calls: number; cost_usd: number }
interface Report {
  models: { deepseek?: Usage; gpt_oss?: Usage; other?: Usage };
  backup_answers: { task: string; answers: number }[];
  reuse: Record<string, { count: number; tokens: number; usd: number }>;
  job_analysis: { paid: number; reused: number; hit_ratio_pct: number | null };
  all_time: { jobs_answered_from_shared_results: number; chats_folded: number; chats_folded_without_a_model: number };
}

const n = (v: number) => v.toLocaleString("en-IN");

/** What each model cost, when the backup had to answer, and which calls were not needed. Last 30 days. */
export function ModelCostCard() {
  const q = useQuery({
    queryKey: ["admin-ai-model-costs"],
    queryFn: () => api.get<Report>("/admin/ai/model-costs", { params: { days: 30 } }).then((r) => r.data),
  });
  const d = q.data;
  const rows: [string, string][] = d
    ? [
        ["DeepSeek V4.1 Flash", `${formatAdaptiveUsd(d.models.deepseek?.cost_usd ?? 0)} · ${n(d.models.deepseek?.calls ?? 0)} calls`],
        ["GPT-OSS 20B", `${formatAdaptiveUsd(d.models.gpt_oss?.cost_usd ?? 0)} · ${n(d.models.gpt_oss?.calls ?? 0)} calls`],
        ...(d.models.other ? [["Earlier models", `${formatAdaptiveUsd(d.models.other.cost_usd)} · ${n(d.models.other.calls)} calls`] as [string, string]] : []),
        ...d.backup_answers.map((t): [string, string] => [`Backup answered: ${t.task}`, n(t.answers)]),
        ["Job analyses reused", `${n(d.job_analysis.reused)} of ${n(d.job_analysis.reused + d.job_analysis.paid)}${d.job_analysis.hit_ratio_pct != null ? ` · ${d.job_analysis.hit_ratio_pct}%` : ""}`],
        ["Double work prevented", n((d.reuse.waited_for_job?.count ?? 0) + (d.reuse.repeated_answers?.count ?? 0))],
        ["Saved by reuse", `${formatAdaptiveUsd(Object.values(d.reuse).reduce((s, r) => s + r.usd, 0))} · ${n(Object.values(d.reuse).reduce((s, r) => s + r.tokens, 0))} tokens`],
        ["Jobs from shared answers, all time", n(d.all_time.jobs_answered_from_shared_results)],
        ["Chats shortened without AI, all time", `${n(d.all_time.chats_folded_without_a_model)} of ${n(d.all_time.chats_folded)}`],
      ]
    : [];
  return (
    <section aria-label="Model costs" className="rounded-xl border border-white/[0.06] p-4">
      <h3 className="text-[13px] font-semibold text-white">Models, last 30 days</h3>
      <p className="mt-0.5 text-[11px] text-zinc-500">DeepSeek does every task. GPT-OSS answers only when all three DeepSeek providers have failed.</p>
      {q.isError && <p className="mt-2 text-[11px] text-zinc-400">This report could not be loaded.</p>}
      {q.isLoading && <p className="mt-2 text-[11px] text-zinc-500">Loading…</p>}
      <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 text-[11px] sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex flex-wrap justify-between gap-x-3">
            <dt className="text-zinc-500">{k}</dt>
            <dd className="tabular-nums text-white">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

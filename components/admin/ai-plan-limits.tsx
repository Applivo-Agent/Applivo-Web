"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";

type Limits = Record<string, number>;
interface PlanRow { limits: Limits; defaults: Limits; changed: boolean; reason: string | null }

const ROWS: [string, string][] = [
  ["daily_usd", "USD a day"],
  ["monthly_usd", "USD a month"],
  ["daily_requests", "Requests a day"],
  ["monthly_requests", "Requests a month"],
  ["daily_tokens", "Tokens a day"],
  ["monthly_tokens", "Tokens a month"],
  ["concurrent", "Running at once"],
  ["daily_documents", "Resume and letter requests a day"],
];

/** Fair-use limits per plan. They sit above what a plan promises and stop abuse; the plan's own limits are not changed here. */
export function AiPlanLimits() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-ai-plan-limits"],
    queryFn: () => api.get<{ plans: Record<string, PlanRow> }>("/admin/ai/limits").then((r) => r.data.plans),
  });
  const [edit, setEdit] = useState<{ plan: string; values: Record<string, string>; reason: string } | null>(null);
  const save = useMutation({
    mutationFn: (body: object) => api.put("/admin/ai/budgets/limits", body),
    onSuccess: () => {
      toast.success("Plan limits updated");
      setEdit(null);
      qc.invalidateQueries({ queryKey: ["admin-ai-plan-limits"] });
      qc.invalidateQueries({ queryKey: ["admin-ai-budgets"] });
    },
    onError: (e) => toast.error(getErrorMessage(e, "Could not update the limits")),
  });

  const submit = (clear: boolean) => {
    if (!edit) return;
    if (!edit.reason.trim()) return void toast.error("A reason is required and recorded in the audit log");
    if (clear) return save.mutate({ scope: "plan", plan: edit.plan, daily_usd: null, reason: edit.reason.trim() });
    const n = Object.fromEntries(Object.entries(edit.values).map(([k, v]) => [k, Number(v)]));
    if (Object.values(n).some((v) => !Number.isFinite(v) || v <= 0)) return void toast.error("Every limit must be a number above 0");
    const { daily_usd, ...limits } = n;
    save.mutate({ scope: "plan", plan: edit.plan, daily_usd, limits, reason: edit.reason.trim() });
  };

  return (
    <section aria-label="Limits per plan" className="rounded-xl border border-white/[0.06] p-4">
      <h3 className="text-[13px] font-semibold text-white">Fair-use limits per plan</h3>
      <p className="mt-0.5 text-[11px] text-zinc-500">A safety net above what each plan promises. Checked on the server before every AI call.</p>
      {q.isError && <p className="mt-2 text-[11px] text-zinc-400">The limits could not be loaded.</p>}
      {q.data && (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-[11px]">
            <thead>
              <tr className="h-8 border-b border-white/[0.06] text-[11px] text-zinc-400">
                <th className="py-1 pr-3 font-medium">Limit</th>
                {Object.entries(q.data).map(([plan, p]) => (
                  <th key={plan} className="px-3 py-1 font-medium">
                    <button
                      className="text-zinc-300 underline-offset-2 hover:text-white hover:underline"
                      onClick={() => setEdit({ plan, reason: "", values: Object.fromEntries(ROWS.map(([k]) => [k, String(p.limits[k])])) })}
                    >
                      {plan === "NONE" ? "No plan" : plan.charAt(0) + plan.slice(1).toLowerCase()}
                      {p.changed ? " (changed)" : ""}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {ROWS.map(([k, label]) => (
                <tr key={k} className="h-8">
                  <td className="py-1 pr-3 text-zinc-500">{label}</td>
                  {Object.entries(q.data).map(([plan, p]) => (
                    <td key={plan} className="px-3 py-1 tabular-nums text-white">{p.limits[k].toLocaleString("en-US")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {edit && (
        <form
          className="mt-4 border-t border-white/[0.06] pt-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit(false);
          }}
        >
          <p className="text-[11px] text-white">Change {edit.plan}</p>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {ROWS.map(([k, label]) => (
              <label key={k} className="text-[11px] text-zinc-500">
                {label}
                <input
                  inputMode="decimal"
                  value={edit.values[k]}
                  onChange={(e) => setEdit({ ...edit, values: { ...edit.values, [k]: e.target.value } })}
                  className="mt-1 h-8 w-full rounded-md border border-white/[0.08] bg-transparent px-2 text-[11px] text-white"
                />
              </label>
            ))}
          </div>
          <label className="mt-2 block text-[11px] text-zinc-500">
            Reason
            <input
              value={edit.reason}
              onChange={(e) => setEdit({ ...edit, reason: e.target.value })}
              className="mt-1 h-8 w-full rounded-md border border-white/[0.08] bg-transparent px-2 text-[11px] text-white"
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
            <button type="submit" disabled={save.isPending} className="h-8 rounded-md bg-white px-3 font-medium text-black disabled:opacity-50">Save</button>
            {q.data?.[edit.plan]?.changed && (
              <button type="button" disabled={save.isPending} onClick={() => submit(true)} className="h-8 rounded-md border border-white/[0.08] px-3 text-white">Back to the default</button>
            )}
            <button type="button" onClick={() => setEdit(null)} className="h-8 px-3 text-zinc-400 hover:text-white">Cancel</button>
          </div>
        </form>
      )}
    </section>
  );
}

"use client";
import React, { useState } from "react";
import { AlertCircle, RotateCcw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { Card, CardHeader } from "./ui/card";
import { CopyId } from "./ui/copy-id";

export interface FailedJob {
  id: string;
  job_title?: string;
  company?: string;
  error?: string;
  retry_count?: number;
  updated_at?: string;
}

interface ErrorsTabProps {
  failedJobs: FailedJob[];
  setFailedJobs: React.Dispatch<React.SetStateAction<FailedJob[]>>;
  loading: boolean;
}

const MAX_RETRIES = 5; // mirrors MAX_ADMIN_RETRIES on the server, which is the real enforcement
const isUnverified = (j: FailedJob) => (j.error ?? "").toUpperCase().startsWith("UNVERIFIED");

export function ErrorsTab({ failedJobs, setFailedJobs, loading }: ErrorsTabProps) {
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const handleRetry = async (appId: string) => {
    setRetryingId(appId);
    try {
      await api.post(`/admin/queue/retry/${appId}`);
      toast.success("Application successfully requeued for execution");
      setFailedJobs((prev) => prev.filter((j) => j.id !== appId));
    } catch (err) {
      toast.error(getErrorMessage(err, "Retry dispatch failed"));
    } finally {
      setRetryingId(null);
    }
  };

  if (loading && failedJobs.length === 0) {
    return (
      <div className="py-6 text-center text-zinc-500 flex flex-col items-center">
        <AlertCircle className="h-4 w-4 text-zinc-500 mb-1.5 animate-pulse" />
        <p className="text-[13px] text-zinc-300">Synchronizing failure registry...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      <div>
        <h1 className="text-[length:var(--fs-title)] font-normal leading-7 text-white tracking-[-0.01em]">Critical Failure Registry</h1>
        <p className="text-[12px] text-zinc-400 mt-0.5 truncate">
          Jobs and applications that halted or exceeded retry limits. Operators can inspect signatures and trigger retries.
        </p>
      </div>

      <Card>
        <CardHeader
          title="Active Failure Signatures"
          description={`${failedJobs.length} unresolved failures require attention`}
          action={
            <span className="text-[12px] tabular-nums text-zinc-400">
              {failedJobs.length === 0 ? "Registry clear" : `${failedJobs.length} signatures`}
            </span>
          }
        />

        <div className="overflow-x-auto mt-1">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="h-8 border-b border-white/[0.08] text-[11.5px] font-medium text-zinc-400 normal-case">
                <th className="py-2 px-3.5 first:pl-0">Bot process / Job</th>
                <th className="py-2 px-3">Target entity</th>
                <th className="py-2 px-3">Failure signature</th>
                <th className="py-2 px-3">Retries</th>
                <th className="py-2 px-3">Logged date</th>
                <th className="py-2 px-3.5 last:pr-0 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {failedJobs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center">
                    <div className="h-8 w-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-2">
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    </div>
                    <p className="text-[13px] font-semibold text-white">Registry Completely Clear</p>
                    <p className="text-[12px] text-zinc-400 max-w-sm mx-auto mt-0.5">
                      No high-severity application failure events detected in the current operational cycle.
                    </p>
                  </td>
                </tr>
              ) : (
                failedJobs.map((job) => (
                  <tr key={job.id} className="h-9 hover:bg-white/[0.02] transition-colors">
                    <td className="py-2 px-3.5 first:pl-0">
                      <div className="font-medium text-white truncate max-w-[240px]">
                        {job.job_title || "Candidate Application"}
                      </div>
                      <CopyId id={job.id} />
                    </td>
                    <td className="py-2 px-3 text-zinc-300 font-medium">
                      {job.company || "Direct Portal"}
                    </td>
                    <td className="py-2 px-3">
                      <span className="inline-flex items-center max-w-[300px] truncate h-5 text-[11px] font-mono px-2 rounded-md bg-rose-500/[0.08] text-rose-300 border border-rose-500/20">
                        {job.error || "Unknown Application Exception"}
                      </span>
                    </td>
                    <td className="py-2 px-3 tabular-nums text-zinc-400">
                      {job.retry_count ?? 0}
                    </td>
                    <td className="py-2 px-3 text-[11.5px] tabular-nums text-zinc-500">
                      {job.updated_at ? new Date(job.updated_at).toLocaleString() : "—"}
                    </td>
                    <td className="py-2 px-3.5 last:pr-0 text-right">
                      <button
                        onClick={() => handleRetry(job.id)}
                        disabled={retryingId === job.id || isUnverified(job) || (job.retry_count ?? 0) >= MAX_RETRIES}
                        title={
                          isUnverified(job)
                            ? "The site never confirmed this application, so it may already have been submitted. Verify it on the site instead of retrying."
                            : (job.retry_count ?? 0) >= MAX_RETRIES
                              ? `Already retried ${MAX_RETRIES} times`
                              : undefined
                        }
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] text-zinc-200 text-[12px] font-medium transition-colors disabled:opacity-50"
                      >
                        <RotateCcw className={`h-3.5 w-3.5 ${retryingId === job.id ? "animate-spin" : ""}`} />
                        <span>Retry</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

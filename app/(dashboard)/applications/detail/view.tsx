"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationsApi, jobsApi } from "@/lib/api";
import { useSearchParams, useRouter } from "next/navigation";
import { cn, getStatusLabel, formatDateTime, formatDate, formatCurrency } from "@/lib/utils";
import { CompanyLogo } from "@/components/jobs/company-logo";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  ExternalLink,
  Calendar,
  Edit3,
  Mail,
  AlignLeft,
  ShieldAlert,
  Users,
  ChevronRight,
  Briefcase,
  FileText,
  Clock,
  Loader2,
  Trash2,
  DollarSign,
  Percent,
} from "lucide-react";

export default function ApplicationDetailPage() {
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const qc = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [form, setForm] = useState({
    status: "",
    recruiter_name: "",
    recruiter_email: "",
    interview_date: "",
    offer_salary: "",
    notes: "",
  });

  const { data: app, isLoading } = useQuery({
    queryKey: ["application", id],
    queryFn: () => applicationsApi.get(id).then((r) => r.data),
  });

  const { data: job } = useQuery({
    queryKey: ["job", app?.job_id],
    queryFn: () => jobsApi.get(app.job_id).then((r) => r.data),
    enabled: !!app?.job_id,
  });

  const updateMut = useMutation({
    mutationFn: (data: any) => applicationsApi.updateStatus(id, data),
    onSuccess: () => {
      toast.success("Application updated successfully");
      setIsEditing(false);
      qc.invalidateQueries({ queryKey: ["application", id] });
      qc.invalidateQueries({ queryKey: ["applications"] });
      qc.invalidateQueries({ queryKey: ["applications-stats"] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.detail || "Failed to update application");
    },
  });

  const deleteMut = useMutation({
    mutationFn: () => applicationsApi.delete(id),
    onSuccess: () => {
      toast.success("Application deleted");
      qc.invalidateQueries({ queryKey: ["applications"] });
      qc.invalidateQueries({ queryKey: ["applications-stats"] });
      router.push("/applications");
    },
    onError: () => toast.error("Failed to delete application"),
  });

  if (isLoading) {
    return (
      <div className="dash-page relative w-full space-y-4">
        <div className="h-6 w-32 bg-[var(--app-hover)] rounded animate-pulse" />
        <div className="h-44 bg-[var(--app-card)] border border-[var(--app-border)] rounded-lg animate-pulse" />
        <div className="h-64 bg-[var(--app-card)] border border-[var(--app-border)] rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!app) {
    return (
      <div className="dash-page relative w-full text-center py-20">
        <p className="text-[14px] text-[var(--app-text-dim)]">Application not found.</p>
        <Link
          href="/applications"
          className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-[var(--app-text)] font-medium hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Applications
        </Link>
      </div>
    );
  }

  const handleStartEdit = () => {
    setForm({
      status: app.status || "queued",
      recruiter_name: app.recruiter_name ?? "",
      recruiter_email: app.recruiter_email ?? "",
      interview_date: app.interview_date ? new Date(app.interview_date).toISOString().slice(0, 16) : "",
      offer_salary: app.offer_salary?.toString() ?? "",
      notes: app.notes ?? "",
    });
    setIsEditing(true);
  };

  const submitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMut.mutate({
      status: form.status,
      recruiter_name: form.recruiter_name || null,
      recruiter_email: form.recruiter_email || null,
      offer_salary: form.offer_salary ? parseInt(form.offer_salary) : null,
      interview_date: form.interview_date ? new Date(form.interview_date).toISOString() : null,
      notes: form.notes || null,
    });
  };

  const roleTitle = app?.job_title_snapshot ?? job?.title ?? "Untitled Role";
  const companyName = app?.company_snapshot ?? job?.company_name ?? "—";
  const sourceUrl = app?.job?.source_url ?? job?.source_url;

  return (
    <div className="dash-page relative w-full min-w-0 space-y-5">
      {/* ── 1. Top Back Navigation ──────────────────────────────────── */}
      <div>
        <Link
          href="/applications"
          className="inline-flex items-center gap-1.5 text-[13px] text-[var(--app-text-dim)] hover:text-[var(--app-text)] font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Applications
        </Link>
      </div>

      {/* ── 2. Job & Application Header ─────────────────────────────── */}
      <div className="bg-[var(--app-card)] border border-[var(--app-border)] rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <CompanyLogo companyName={companyName} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[11px] font-medium rounded border border-[var(--app-border-strong)] bg-[var(--app-nested)] text-[var(--app-text)]">
                  {getStatusLabel(app.status)}
                </span>
                {app.match_score_at_apply ? (
                  <span className="px-2 py-0.5 text-[11px] font-mono font-medium rounded border border-[var(--app-border)] bg-[var(--app-nested)] text-[var(--app-text)]">
                    {Math.round(app.match_score_at_apply)}% Match
                  </span>
                ) : null}
              </div>

              <h1 className="text-[20px] sm:text-[22px] font-semibold text-[var(--app-text)] tracking-tight leading-snug">
                {roleTitle}
              </h1>
              <p className="text-[13px] text-[var(--app-text-dim)] mt-0.5">
                {companyName}
              </p>
            </div>
          </div>

          {/* Action Buttons (Strictly neutral theme, no stars or decorative icons) */}
          <div className="flex items-center gap-2 shrink-0 self-start">
            <button
              onClick={handleStartEdit}
              className="h-8 px-3 flex items-center gap-1.5 bg-[var(--app-card)] hover:bg-[var(--app-hover)] border border-[var(--app-border)] rounded-md text-[12px] font-medium text-[var(--app-text)] transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5 text-[var(--app-label)]" /> Update
            </button>

            {sourceUrl && (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 px-3 flex items-center gap-1.5 bg-[var(--app-card)] hover:bg-[var(--app-hover)] border border-[var(--app-border)] rounded-md text-[12px] font-medium text-[var(--app-text)] transition-colors"
                title="Open original job posting"
              >
                <span>Job Link</span>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--app-label)]" />
              </a>
            )}

            <button
              onClick={() => setDeleteConfirmOpen(true)}
              className="h-8 w-8 flex items-center justify-center bg-[var(--app-card)] hover:bg-rose-500/10 border border-[var(--app-border)] hover:border-rose-500/30 text-[var(--app-label)] hover:text-rose-500 rounded-md transition-colors"
              title="Delete application"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Bot Execution Alert (if failed) */}
        {app.status === "failed" && app.bot_error && (
          <div className="mt-4 p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-md flex items-start gap-3">
            <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-rose-500 dark:text-rose-400">
                Automated application failed (Attempt {app.retry_count || 1}/3)
              </p>
              <p className="text-[12px] text-[var(--app-text-dim)] font-mono bg-[var(--app-nested)] border border-[var(--app-border)] p-2 rounded mt-1.5 overflow-x-auto">
                {app.bot_error}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── 3. Main Details & Editing ────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left Column: Information, Notes & Form */}
        <div className="lg:col-span-2 space-y-5">
          {isEditing ? (
            <form onSubmit={submitEdit} className="bg-[var(--app-card)] border border-[var(--app-border)] rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--app-border)]">
                <h3 className="text-[15px] font-semibold text-[var(--app-text)] tracking-tight">Edit Application Details</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider mb-1.5">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full h-8 px-2.5 bg-[var(--app-nested)] border border-[var(--app-border)] rounded-md text-[13px] text-[var(--app-text)] focus:outline-none focus:border-[var(--app-border-strong)]"
                  >
                    <option value="pending_approval">Pending Approval</option>
                    <option value="queued">Queued</option>
                    <option value="applying">Applying</option>
                    <option value="applied">Applied</option>
                    <option value="viewed">Viewed</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="interview_scheduled">Interview Scheduled</option>
                    <option value="interview_completed">Interview Completed</option>
                    <option value="offer_received">Offer Received</option>
                    <option value="offer_accepted">Offer Accepted</option>
                    <option value="offer_declined">Offer Declined</option>
                    <option value="rejected">Rejected</option>
                    <option value="withdrawn">Withdrawn</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider mb-1.5">
                    Interview Date
                  </label>
                  <input
                    type="datetime-local"
                    value={form.interview_date}
                    onChange={(e) => setForm({ ...form, interview_date: e.target.value })}
                    className="w-full h-8 px-2.5 bg-[var(--app-nested)] border border-[var(--app-border)] rounded-md text-[12px] text-[var(--app-text)] focus:outline-none focus:border-[var(--app-border-strong)]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider mb-1.5">
                    Recruiter Name
                  </label>
                  <input
                    type="text"
                    value={form.recruiter_name}
                    onChange={(e) => setForm({ ...form, recruiter_name: e.target.value })}
                    placeholder="e.g. Jane Smith"
                    className="w-full h-8 px-2.5 bg-[var(--app-nested)] border border-[var(--app-border)] rounded-md text-[13px] text-[var(--app-text)] placeholder-[var(--app-label)] focus:outline-none focus:border-[var(--app-border-strong)]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider mb-1.5">
                    Recruiter Email
                  </label>
                  <input
                    type="email"
                    value={form.recruiter_email}
                    onChange={(e) => setForm({ ...form, recruiter_email: e.target.value })}
                    placeholder="jane@company.com"
                    className="w-full h-8 px-2.5 bg-[var(--app-nested)] border border-[var(--app-border)] rounded-md text-[13px] text-[var(--app-text)] placeholder-[var(--app-label)] focus:outline-none focus:border-[var(--app-border-strong)]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider mb-1.5">
                    Offer Salary (Annual)
                  </label>
                  <input
                    type="number"
                    value={form.offer_salary}
                    onChange={(e) => setForm({ ...form, offer_salary: e.target.value })}
                    placeholder="e.g. 1200000"
                    className="w-full h-8 px-2.5 bg-[var(--app-nested)] border border-[var(--app-border)] rounded-md text-[13px] text-[var(--app-text)] placeholder-[var(--app-label)] focus:outline-none focus:border-[var(--app-border-strong)]"
                  />
                </div>

                <div className="sm:col-span-2 pt-2 border-t border-[var(--app-border)]">
                  <label className="block text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider mb-1.5">
                    Private Notes & Feedback
                  </label>
                  <textarea
                    rows={4}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="w-full p-2.5 bg-[var(--app-nested)] border border-[var(--app-border)] rounded-md text-[13px] text-[var(--app-text)] placeholder-[var(--app-label)] focus:outline-none focus:border-[var(--app-border-strong)] resize-none"
                    placeholder="Interview questions, salary expectations, follow-up dates..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[var(--app-border)]">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="h-8 px-3 bg-[var(--app-nested)] hover:bg-[var(--app-hover)] text-[var(--app-text)] border border-[var(--app-border)] rounded-md text-[12px] font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateMut.isPending}
                  className="h-8 px-4 bg-[var(--app-text)] hover:opacity-90 text-[var(--app-bg)] rounded-md text-[12px] font-medium transition-opacity disabled:opacity-50 flex items-center gap-1.5"
                >
                  {updateMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            /* Application Information Grid */
            <div className="bg-[var(--app-card)] border border-[var(--app-border)] rounded-lg p-5 space-y-5">
              <div>
                <h3 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight mb-4">
                  Application Information
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <p className="text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider mb-1">
                      Status
                    </p>
                    <p className="text-[13px] font-medium text-[var(--app-text)]">
                      {getStatusLabel(app.status)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider mb-1">
                      Date Added
                    </p>
                    <p className="text-[13px] font-medium text-[var(--app-text)]">
                      {formatDate(app.created_at)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider mb-1">
                      Match Score
                    </p>
                    <p className="text-[13px] font-medium text-[var(--app-text)]">
                      {app.match_score_at_apply ? `${Math.round(app.match_score_at_apply)}%` : "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider mb-1">
                      Recruiter
                    </p>
                    <p className="text-[13px] font-medium text-[var(--app-text)] flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[var(--app-label)]" />
                      {app.recruiter_name || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider mb-1">
                      Recruiter Email
                    </p>
                    <p className="text-[13px] font-medium text-[var(--app-text)] flex items-center gap-1.5 truncate">
                      <Mail className="w-3.5 h-3.5 text-[var(--app-label)]" />
                      {app.recruiter_email || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider mb-1">
                      Interview Date
                    </p>
                    <p className="text-[13px] font-medium text-[var(--app-text)] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[var(--app-label)]" />
                      {app.interview_date ? formatDateTime(app.interview_date) : "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider mb-1">
                      Offer Salary
                    </p>
                    <p className="text-[13px] font-medium text-[var(--app-text)]">
                      {app.offer_salary ? formatCurrency(app.offer_salary) : "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Private Notes Section */}
              <div className="pt-4 border-t border-[var(--app-border)]">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-medium text-[var(--app-label)] uppercase tracking-wider flex items-center gap-1.5">
                    <AlignLeft className="w-3.5 h-3.5" /> Private Notes & Feedback
                  </p>
                  <button
                    onClick={handleStartEdit}
                    className="text-[11px] text-[var(--app-text-dim)] hover:text-[var(--app-text)] hover:underline"
                  >
                    Edit notes
                  </button>
                </div>
                {app.notes ? (
                  <p className="text-[13px] text-[var(--app-text)] whitespace-pre-wrap leading-relaxed bg-[var(--app-nested)] p-3 rounded-md border border-[var(--app-border)]">
                    {app.notes}
                  </p>
                ) : (
                  <p className="text-[12px] text-[var(--app-label)] italic">
                    No notes recorded yet.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Connected Job & Resume Links */}
          <div className="bg-[var(--app-card)] border border-[var(--app-border)] rounded-lg p-5">
            <h3 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight mb-3">
              Linked Assets
            </h3>
            <div className="space-y-2.5">
              <Link
                href={`/jobs/${app.job_id}`}
                className="flex items-center gap-3 p-3 bg-[var(--app-nested)] border border-[var(--app-border)] rounded-md hover:bg-[var(--app-hover)] transition-colors"
              >
                <Briefcase className="w-4 h-4 text-[var(--app-label)] shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-[var(--app-text)] truncate">Job Details</p>
                  <p className="text-[11px] text-[var(--app-text-dim)] truncate">View role posting and fit breakdown</p>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--app-label)]" />
              </Link>
              {app.resume_id && (
                <Link
                  href="/resumes"
                  className="flex items-center gap-3 p-3 bg-[var(--app-nested)] border border-[var(--app-border)] rounded-md hover:bg-[var(--app-hover)] transition-colors"
                >
                  <FileText className="w-4 h-4 text-[var(--app-label)] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-[var(--app-text)] truncate">Applied Resume</p>
                    <p className="text-[11px] text-[var(--app-text-dim)] truncate">View document used for this application</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--app-label)]" />
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Lifecycle Timeline */}
        <div className="bg-[var(--app-card)] border border-[var(--app-border)] rounded-lg p-5">
          <h3 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight mb-5 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--app-label)]" /> Lifecycle Timeline
          </h3>

          <div className="relative border-l border-[var(--app-border)] ml-2.5 space-y-5">
            <div className="relative pl-5">
              <div className="absolute w-2 h-2 bg-[var(--app-text)] rounded-full left-[-4.5px] top-1.5" />
              <p className="text-[13px] font-medium text-[var(--app-text)]">{getStatusLabel(app.status)}</p>
              <p className="text-[11px] text-[var(--app-label)] mt-0.5">Current Status</p>
            </div>

            {app.applied_at && (
              <div className="relative pl-5">
                <div className="absolute w-2 h-2 bg-[var(--app-label)] rounded-full left-[-4.5px] top-1.5" />
                <p className="text-[13px] text-[var(--app-text-dim)]">Submitted</p>
                <p className="text-[11px] text-[var(--app-label)] mt-0.5">{formatDateTime(app.applied_at)}</p>
              </div>
            )}

            <div className="relative pl-5">
              <div className="absolute w-2 h-2 bg-[var(--app-label)] rounded-full left-[-4.5px] top-1.5" />
              <p className="text-[13px] text-[var(--app-text-dim)]">Created</p>
              <p className="text-[11px] text-[var(--app-label)] mt-0.5">{formatDateTime(app.created_at)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── 4. Delete Confirmation Dialog ───────────────────────────── */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-[var(--app-card)] border border-[var(--app-border-strong)] rounded-lg p-5 max-w-md w-full shadow-2xl">
            <h3 className="text-[16px] font-semibold text-[var(--app-text)] mb-2">Delete Application</h3>
            <p className="text-[13px] text-[var(--app-text-dim)] mb-5">
              Are you sure you want to delete this application record? This action will remove the application history
              and cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                onClick={() => setDeleteConfirmOpen(false)}
                className="h-8 px-3.5 rounded-md bg-[var(--app-nested)] hover:bg-[var(--app-hover)] text-[var(--app-text)] border border-[var(--app-border)] text-[12px] font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMut.mutate()}
                disabled={deleteMut.isPending}
                className="h-8 px-3.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-[12px] font-medium transition-colors disabled:opacity-50"
              >
                {deleteMut.isPending ? "Deleting..." : "Delete Application"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

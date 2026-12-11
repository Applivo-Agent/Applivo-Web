"use client";

import React, { useState } from "react";
import {
  FileText,
  Upload,
  Plus,
  Download,
  Trash2,
  CheckCircle,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useDropzone } from "react-dropzone";
import { cn, formatDate } from "@/lib/utils";
import { toast } from "sonner";
import axios from "axios";

interface MyResumesManagerProps {
  resumes: any[];
  isLoading: boolean;
  onSetDefault: (id: string) => void;
  onDelete: (id: string) => void;
  onUpload: (file: File) => Promise<void>;
  isUploading: boolean;
}

export function MyResumesManager({
  resumes,
  isLoading,
  onSetDefault,
  onDelete,
  onUpload,
  isUploading,
}: MyResumesManagerProps) {
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    onDrop: (accepted) => {
      if (accepted.length > 0) setSelectedFile(accepted[0]);
    },
  });

  const handleDownload = async (id: string, filename: string) => {
    try {
      const token = localStorage.getItem("applivo_token") || localStorage.getItem("token");
      const response = await axios.get(`/api/resumes/${id}/file`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename || "resume.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Resume downloaded");
    } catch {
      toast.error("Failed to download resume");
    }
  };

  const handleConfirmUpload = async () => {
    if (!selectedFile) return;
    try {
      await onUpload(selectedFile);
      setSelectedFile(null);
      setUploadModalOpen(false);
    } catch {
      // Error handled in mutation
    }
  };

  const resumeCount = resumes?.length || 0;
  const isAtLimit = resumeCount >= 3;

  return (
    <div className="space-y-4">
      {/* ── Subheader Bar ── */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--app-border)]">
        <div>
          <h2 className="text-[15px] sm:text-[16px] font-bold text-[var(--app-text)] tracking-tight">
            Your Uploaded Resumes
          </h2>
          <p className="text-[12.5px] text-[var(--app-text-dim)] mt-0.5">
            Your primary resume is used by Applivo AI for autofilling applications and tailored generation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11.5px] px-2.5 py-0.5 rounded-full font-medium bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text-dim)] tabular-nums">
            {resumeCount}/3 Resumes
          </span>

          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            disabled={isAtLimit}
            className="h-8 px-3.5 rounded-lg bg-[var(--app-text)] text-[var(--app-bg)] text-[12.5px] font-semibold hover:opacity-90 transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAtLimit ? "Limit Reached" : "Upload Resume"}</span>
          </button>
        </div>
      </div>

      {/* ── Resume List or Empty State ── */}
      {isLoading ? (
        <div className="rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] divide-y divide-[var(--app-border)] overflow-hidden">
          {[1, 2].map((i) => (
            <div key={i} className="p-4 flex items-center justify-between gap-4 animate-pulse">
              <div className="flex items-center gap-3 flex-1">
                <div className="w-9 h-9 rounded-lg bg-[var(--app-nested)] shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3.5 w-1/4 rounded bg-[var(--app-nested)]" />
                  <div className="h-2.5 w-1/3 rounded bg-[var(--app-nested)]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : resumeCount === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--app-border)] bg-[var(--app-card)] p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-[var(--app-nested)] border border-[var(--app-border)] flex items-center justify-center mx-auto mb-3 text-[var(--app-label)]">
            <FileText className="w-5 h-5" />
          </div>
          <h3 className="text-[14px] font-semibold text-[var(--app-text)]">No resumes uploaded yet</h3>
          <p className="text-[12.5px] text-[var(--app-text-dim)] mt-1 max-w-sm mx-auto">
            Upload your master resume in PDF format. Applivo uses it to autofill job applications and tailor versions.
          </p>
          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="mt-4 h-8 px-4 rounded-lg bg-[var(--app-text)] text-[var(--app-bg)] text-[12.5px] font-semibold hover:opacity-90 transition-all inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload your resume</span>
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] divide-y divide-[var(--app-border)] overflow-hidden shadow-2xs">
          {[...resumes]
            .sort((a, b) => Number(Boolean(b.is_default)) - Number(Boolean(a.is_default)))
            .map((res) => {
              const isDefault = Boolean(res.is_default);
              return (
                <div
                  key={res.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 hover:bg-[var(--app-hover)]/60 transition-colors"
                >
                  {/* Left: Icon + Info */}
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={cn(
                        "w-9 h-9 rounded-lg border flex items-center justify-center shrink-0",
                        isDefault
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                          : "bg-[var(--app-nested)] text-[var(--app-label)] border-[var(--app-border)]"
                      )}
                    >
                      <FileText className="w-4 h-4" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-[13.5px] text-[var(--app-text)] truncate">
                          {res.name || "Untitled Resume"}
                        </span>
                        {isDefault && (
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.2 rounded-full bg-[#18181b] text-white dark:bg-white dark:text-[#18181b]">
                            <CheckCircle className="w-3 h-3" />
                            Primary Base
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-[var(--app-text-dim)]">
                        {isDefault ? "Autofill baseline" : "Alternate version"} · Uploaded {formatDate(res.created_at)}
                      </p>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => handleDownload(res.id, `${res.name || "resume"}.pdf`)}
                      className="h-7 px-2.5 rounded-md border border-[var(--app-border)] bg-[var(--app-nested)] hover:bg-[var(--app-hover)] text-[11.5px] font-medium text-[var(--app-text)] transition-colors inline-flex items-center gap-1 cursor-pointer"
                      title="Download PDF"
                    >
                      <Download className="w-3 h-3" />
                      <span>Download</span>
                    </button>

                    {!isDefault && (
                      <>
                        <button
                          type="button"
                          onClick={() => onSetDefault(res.id)}
                          className="h-7 px-2.5 rounded-md border border-[var(--app-border)] bg-[var(--app-nested)] hover:bg-[var(--app-hover)] text-[11.5px] font-medium text-[var(--app-text)] transition-colors cursor-pointer"
                        >
                          Make Primary
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Delete "${res.name}"? This cannot be undone.`)) {
                              onDelete(res.id);
                            }
                          }}
                          className="h-7 w-7 rounded-md border border-transparent hover:border-red-500/20 text-[var(--app-label)] hover:text-red-500 hover:bg-red-500/10 transition-colors inline-flex items-center justify-center cursor-pointer"
                          title="Delete resume"
                          aria-label={`Delete ${res.name}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* ── Upload Modal with Dropzone ── */}
      {uploadModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => !isUploading && setUploadModalOpen(false)}
        >
          <div
            className="bg-[var(--app-card)] border border-[var(--app-border-strong)] rounded-2xl p-5 w-full max-w-md shadow-lg space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-[var(--app-border)]">
              <h3 className="text-[15px] font-bold text-[var(--app-text)]">Upload Base Resume</h3>
              <button
                type="button"
                onClick={() => setUploadModalOpen(false)}
                className="p-1 text-[var(--app-label)] hover:text-[var(--app-text)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              {...getRootProps()}
              className={cn(
                "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors relative overflow-hidden",
                isDragActive
                  ? "border-[var(--app-text)] bg-[var(--app-nested)]"
                  : "border-[var(--app-border)] bg-[var(--app-nested)]/50 hover:border-[var(--app-border-strong)]"
              )}
            >
              <input {...getInputProps()} />
              <div className="w-10 h-10 rounded-xl bg-[var(--app-card)] border border-[var(--app-border)] flex items-center justify-center mx-auto mb-3 shadow-2xs">
                <Upload className="w-4 h-4 text-[var(--app-label)]" />
              </div>
              {selectedFile ? (
                <div>
                  <p className="text-[13px] font-semibold text-[var(--app-text)] truncate max-w-xs mx-auto">
                    {selectedFile.name}
                  </p>
                  <p className="text-[11.5px] text-[var(--app-text)] font-medium mt-1">Ready to upload</p>
                </div>
              ) : (
                <div>
                  <p className="text-[13px] font-semibold text-[var(--app-text)]">Drag & drop your PDF resume</p>
                  <p className="text-[11.5px] text-[var(--app-text-dim)] mt-0.5">or click to browse files</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--app-border)]">
              <button
                type="button"
                onClick={() => setUploadModalOpen(false)}
                disabled={isUploading}
                className="h-8 px-3 rounded-lg border border-[var(--app-border)] bg-transparent text-[12px] font-medium text-[var(--app-text-dim)] hover:text-[var(--app-text)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmUpload}
                disabled={!selectedFile || isUploading}
                className="h-8 px-4 rounded-lg bg-[var(--app-text)] text-[var(--app-bg)] text-[12.5px] font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1.5 shadow-2xs"
              >
                {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                <span>{isUploading ? "Uploading..." : "Upload Resume"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


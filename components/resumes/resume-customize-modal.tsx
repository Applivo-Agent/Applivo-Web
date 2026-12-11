"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Check, Download, ArrowRight, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { UserResumeItem } from "./uploaded-resume-card";
import { TemplatePreviewCanvas } from "./template-preview-canvas";
import { TemplateItem } from "./template-card";

interface ResumeCustomizeModalProps {
  resume: UserResumeItem | null;
  isOpen: boolean;
  isPrimary: boolean;
  templates: TemplateItem[];
  activeTemplateName: string;
  onClose: () => void;
  onSelectTemplate: (templateName: string) => void;
  onSetPrimary?: () => void;
  onDownload?: () => void;
}

export function ResumeCustomizeModal({
  resume,
  isOpen,
  isPrimary,
  templates,
  activeTemplateName,
  onClose,
  onSelectTemplate,
  onSetPrimary,
  onDownload,
}: ResumeCustomizeModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !mounted || !resume) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 dark:bg-black/75 backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative bg-[var(--app-card)] border border-[var(--app-border-strong)] rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-3 right-3 z-30 p-1.5 rounded-full bg-[var(--app-card)]/80 text-[var(--app-label)] hover:text-[var(--app-text)] border border-[var(--app-border)] backdrop-blur-xs transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Side: Resume Document Preview */}
        <div className="w-full md:w-5/12 p-5 bg-[var(--app-inset)] flex flex-col items-center justify-between border-b md:border-b-0 md:border-r border-[var(--app-border)]">
          <div className="w-full max-w-[240px] aspect-[1/1.38] shadow-md rounded-xl overflow-hidden bg-white border border-neutral-200 dark:border-white/10">
            <TemplatePreviewCanvas
              templateKey="user_uploaded"
              userResumeData={{
                name: resume.name.replace(/\.pdf$/i, ""),
                title: "Software Engineer",
              }}
              className="p-3"
            />
          </div>

          <div className="w-full pt-4 space-y-2">
            {onDownload && (
              <button
                type="button"
                onClick={onDownload}
                className="w-full py-1.5 px-3 rounded-xl border border-[var(--app-border)] hover:border-[var(--app-border-strong)] bg-[var(--app-card)] text-[12px] font-semibold text-[var(--app-text)] hover:bg-[var(--app-hover)] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Side: Customization Details & Template Selector */}
        <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between overflow-y-auto space-y-4">
          <div className="space-y-4">
            {/* Header / Info */}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-700">
                  Uploaded Document
                </span>
                {isPrimary && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#18181b] text-[#ffffff] dark:bg-[#ffffff] dark:text-[#18181b] flex items-center gap-1 shadow-2xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                    <span>Active Base</span>
                  </span>
                )}
              </div>
              <h2 className="text-[18px] font-bold text-[var(--app-text)] truncate" title={resume.name}>
                {resume.name}
              </h2>
              <p className="text-[12.5px] text-[var(--app-text-dim)]">
                Customize this resume with any format from the template library below.
              </p>
            </div>

            {/* Set as Primary Base Action */}
            {!isPrimary && onSetPrimary && (
              <div className="p-3 rounded-xl bg-[var(--app-inset)] border border-[var(--app-border)] flex items-center justify-between gap-2">
                <div>
                  <p className="text-[12.5px] font-semibold text-[var(--app-text)]">
                    Make Primary Base Resume
                  </p>
                  <p className="text-[11px] text-[var(--app-text-dim)]">
                    Applivo AI uses your primary resume for job autofill and generation.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSetPrimary}
                  className="px-2.5 py-1 rounded-lg bg-[var(--app-text)] text-[var(--app-bg)] text-[11px] font-semibold hover:opacity-90 transition-opacity cursor-pointer shrink-0 shadow-2xs"
                >
                  Set Primary
                </button>
              </div>
            )}

            {/* Choose Template to Format */}
            <div className="space-y-2">
              <label className="text-[12.5px] font-bold text-[var(--app-text)]">
                Choose Template to Apply
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
                {templates.slice(0, 6).map((tpl) => {
                  const isCurSelected = activeTemplateName === tpl.name;
                  return (
                    <div
                      key={tpl.id}
                      onClick={() => onSelectTemplate(tpl.name)}
                      className={cn(
                        "p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1",
                        isCurSelected
                          ? "border-[#0f172a] dark:border-white bg-[#0f172a]/5 dark:bg-white/10 ring-1 ring-[#0f172a]/15 dark:ring-white/20"
                          : "border-[var(--app-border)] hover:border-[var(--app-border-strong)] bg-[var(--app-card)] hover:bg-[var(--app-hover)]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold text-[12px] text-[var(--app-text)] truncate">
                          {tpl.displayName}
                        </span>
                        {isCurSelected && (
                          <Check className="w-3.5 h-3.5 text-[#0f172a] dark:text-[#ffffff] shrink-0 stroke-[3]" />
                        )}
                      </div>
                      <span className="text-[10.5px] text-[var(--app-text-dim)] truncate capitalize">
                        {tpl.style || "Professional"} · {tpl.industry || "General"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="pt-3 border-t border-[var(--app-border)] flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="text-[12.5px] text-[var(--app-text-dim)] hover:text-[var(--app-text)] font-medium cursor-pointer"
            >
              Done
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                const elem = document.getElementById("templates-catalog-section");
                elem?.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--app-text)] hover:opacity-80 transition-opacity cursor-pointer"
            >
              <span>Browse All Templates</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}


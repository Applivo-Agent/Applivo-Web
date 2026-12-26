"use client";

import { modalCard, modalOverlay } from "@/components/ui/dialog";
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
      className={modalOverlay}
      onClick={onClose}
    >
      <div
        className={cn(modalCard, "max-w-3xl max-h-[90vh] flex flex-col md:flex-row")}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 z-30 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--app-text-dim)] transition-colors hover:bg-[var(--app-nested)] hover:text-[var(--app-text)]"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Side: Resume Document Preview */}
        <div className="w-full md:w-5/12 p-5 bg-[var(--app-inset)] flex flex-col items-center justify-between border-b md:border-b-0 md:border-r border-[var(--app-border)]">
          <div className="w-full max-w-[240px] aspect-[1/1.38] shadow-md rounded-lg overflow-hidden bg-white border border-neutral-200 dark:border-white/10">
            <TemplatePreviewCanvas
              templateKey="user_uploaded"
              userResumeData={{
                name: resume.name.replace(/\.(pdf|docx)$/i, ""),
                title: "Resume",
              }}
              className="p-3"
            />
          </div>

          <div className="w-full pt-4 space-y-2">
            {onDownload && (
              <button
                type="button"
                onClick={onDownload}
                className="w-full py-1.5 px-3 rounded-lg border border-[var(--app-border)] hover:border-[var(--app-border-strong)] bg-[var(--app-card)] text-[12px] font-semibold text-[var(--app-text)] hover:bg-[var(--app-hover)] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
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
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--app-nested)] text-[var(--app-text-dim)] border border-[var(--app-border-strong)]">
                  Uploaded Document
                </span>
                {isPrimary && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--app-text)] text-[var(--app-bg)] flex items-center gap-1 shadow-2xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                    <span>Active Base</span>
                  </span>
                )}
              </div>
              <h2 className="pr-8 text-[15px] font-semibold leading-5 tracking-tight text-[var(--app-text)] truncate" title={resume.name}>
                {resume.name}
              </h2>
              <p className="text-[13px] text-[var(--app-text-dim)]">
                Customize this resume with any format from the template library below.
              </p>
            </div>

            {/* Set as Primary Base Action */}
            {!isPrimary && onSetPrimary && (
              <div className="p-3 rounded-lg bg-[var(--app-inset)] border border-[var(--app-border)] flex items-center justify-between gap-2">
                <div>
                  <p className="text-[13px] font-semibold text-[var(--app-text)]">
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
              <label className="text-[13px] font-semibold text-[var(--app-text)]">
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
                        "p-2.5 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between gap-1",
                        isCurSelected
                          ? "border-[var(--app-text)] bg-[var(--app-nested)]"
                          : "border-[var(--app-border)] hover:border-[var(--app-border-strong)] bg-[var(--app-card)] hover:bg-[var(--app-hover)]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold text-[12px] text-[var(--app-text)] truncate">
                          {tpl.displayName}
                        </span>
                        {isCurSelected && (
                          <Check className="w-3.5 h-3.5 text-[var(--app-text)] shrink-0 stroke-[3]" />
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
              className="text-[13px] text-[var(--app-text-dim)] hover:text-[var(--app-text)] font-medium cursor-pointer"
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


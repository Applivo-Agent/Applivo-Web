"use client";

import { modalCard, modalOverlay } from "@/components/ui/dialog";
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Check, Lock, FileText, Download } from "lucide-react";
import { TemplateItem } from "./template-card";
import { TemplatePreviewCanvas } from "./template-preview-canvas";
import { cn } from "@/lib/utils";

interface TemplatePreviewModalProps {
  template: TemplateItem | null;
  isSelected: boolean;
  isLocked?: boolean;
  onClose: () => void;
  onSelect: () => void;
}

export function TemplatePreviewModal({
  template,
  isSelected,
  isLocked = false,
  onClose,
  onSelect,
}: TemplatePreviewModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!template) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [template, onClose]);

  if (!template || !mounted) return null;

  return createPortal(
    <div
      className={modalOverlay}
      onClick={onClose}
    >
      <div
        className={cn(modalCard, "max-w-2xl max-h-[90vh] flex flex-col md:flex-row")}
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

        {/* Left: Big Document Canvas */}
        <div className="w-full md:w-3/5 p-4 sm:p-6 bg-[var(--app-inset)] flex items-center justify-center border-b md:border-b-0 md:border-r border-[var(--app-border)]">
          <div className="w-full max-w-xs aspect-[3/4] shadow-md rounded-lg overflow-hidden">
            <TemplatePreviewCanvas
              templateKey={template.name}
              isLocked={isLocked}
              className="p-3"
            />
          </div>
        </div>

        {/* Right: Info and Action */}
        <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                {template.isAiGenerated && (
                  <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                    AI Generated
                  </span>
                )}
                {template.isAtsFriendly && (
                  <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-neutral-500/10 text-neutral-800 dark:text-neutral-200 border border-neutral-500/20">
                    ATS Friendly
                  </span>
                )}
              </div>
              <h2 className="pr-8 text-[15px] font-semibold leading-5 tracking-tight text-[var(--app-text)]">
                {template.displayName}
              </h2>
              <p className="text-[13px] text-[var(--app-text-dim)] mt-0.5">
                {template.publishedText || template.creator || "Professionally designed template"}
              </p>
            </div>

            <p className="text-[13px] text-[var(--app-text-dim)] leading-relaxed">
              {template.description ||
                "This clean, structured template is optimized for readability, ATS parsers, and executive presentation across modern hiring platforms."}
            </p>

            <div className="space-y-1.5 text-[12px] text-[var(--app-text-dim)] pt-2 border-t border-[var(--app-border)]">
              <div className="flex justify-between">
                <span>Layout Style:</span>
                <span className="font-medium text-[var(--app-text)] capitalize">
                  {template.style || "Modern"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Recommended Roles:</span>
                <span className="font-medium text-[var(--app-text)]">
                  {template.industry || "General / Technology"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>LaTeX Engine:</span>
                <span className="font-medium text-[var(--app-text)]">ModernCV / XeLaTeX</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-[var(--app-border)]">
            <button
              type="button"
              disabled={isLocked}
              onClick={() => {
                onSelect();
                onClose();
              }}
              className={cn(
                "w-full h-9 rounded-lg text-[13px] font-semibold transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer",
                isLocked
                  ? "bg-[var(--app-nested)] text-[var(--app-text-dim)] cursor-not-allowed"
                  : isSelected
                  ? "bg-[var(--app-text)] text-[var(--app-bg)]"
                  : "bg-[var(--app-text)] text-[var(--app-bg)] hover:opacity-90"
              )}
            >
              {isSelected ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Currently Active Template</span>
                </>
              ) : isLocked ? (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Upgrade to Unlock</span>
                </>
              ) : (
                <span>Set as Active Template</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

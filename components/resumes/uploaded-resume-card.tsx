"use client";

import React, { useState, useRef, useEffect } from "react";
import { Check, Download, Trash2, MoreVertical, CheckCircle2, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { TemplatePreviewCanvas } from "./template-preview-canvas";

export interface UserResumeItem {
  id: string;
  name: string;
  file_path?: string;
  is_default?: boolean;
  created_at?: string;
  parsed_content?: any;
}

interface UploadedResumeCardProps {
  resume: UserResumeItem;
  isPrimary: boolean;
  onSelectPrimary?: () => void;
  onDelete?: () => void;
  onDownload?: () => void;
  onPreview?: () => void;
}

export function UploadedResumeCard({
  resume,
  isPrimary,
  onSelectPrimary,
  onDelete,
  onDownload,
  onPreview,
}: UploadedResumeCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Format uploaded date
  const formattedDate = React.useMemo(() => {
    if (!resume.created_at) return "Uploaded recently";
    try {
      const d = new Date(resume.created_at);
      return `Uploaded ${d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;
    } catch {
      return "Uploaded recently";
    }
  }, [resume.created_at]);

  return (
    <div
      onClick={onPreview}
      className={cn(
        "group relative flex flex-col justify-between rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden",
        "w-full p-2.5 bg-[#f4f5f7] dark:bg-[#18181b] shadow-2xs",
        isPrimary
          ? "border-[#0f172a] dark:border-[#ffffff] ring-1.5 ring-[#0f172a]/15 dark:ring-white/20 shadow-xs"
          : "border-[#e2e4e8] dark:border-white/10 hover:border-[#d4d4d8] dark:hover:border-white/25 hover:-translate-y-0.5 hover:shadow-xs"
      )}
    >
      {/* ── Top Area: Resume Document Preview (Exact Matching 1.58/1 Aspect Ratio) ── */}
      <div className="relative aspect-[1.58/1] w-full rounded-lg overflow-hidden bg-[#ffffff] shadow-2xs border border-neutral-200/70 dark:border-white/10">
        <TemplatePreviewCanvas
          templateKey="user_uploaded"
          userResumeData={{
            name: resume.name.replace(/\.pdf$/i, ""),
            title: "Software Engineer",
          }}
        />

        {/* Primary Resume Badge (Small & unobtrusive matching TemplateCard) */}
        {isPrimary && (
          <div className="absolute top-1.5 right-1.5 z-10 bg-[#0f172a] text-[#ffffff] dark:bg-[#ffffff] dark:text-[#0f172a] px-1.5 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1 shadow-2xs">
            <Check className="w-2.5 h-2.5 stroke-[3]" />
            <span>Primary</span>
          </div>
        )}

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-1.5 p-1.5 z-10 backdrop-blur-[1px]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPreview?.();
            }}
            className="px-2.5 py-1 rounded-md bg-[#0f172a] text-[#ffffff] dark:bg-[#ffffff] dark:text-[#0f172a] text-[11px] font-semibold shadow-2xs hover:opacity-90 transition-opacity cursor-pointer flex items-center gap-1"
          >
            <Eye className="w-2.5 h-2.5" />
            <span>Customize</span>
          </button>
          {onDownload && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDownload();
              }}
              className="px-2 py-1 rounded-md bg-[#ffffff]/95 text-[#0f172a] text-[11px] font-semibold shadow-2xs hover:bg-[#ffffff] transition-colors cursor-pointer flex items-center gap-1"
            >
              <Download className="w-2.5 h-2.5" />
              <span>Download</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Bottom Metadata Area ── */}
      <div className="pt-2 px-0.5 space-y-0.5 relative">
        <div className="flex items-center justify-between gap-1">
          <h4
            className="font-semibold text-[12.5px] text-[#0f172a] dark:text-[#f4f4f5] transition-colors truncate leading-tight"
            title={resume.name}
          >
            {resume.name}
          </h4>

          {/* Contextual Action Menu */}
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen(!menuOpen);
              }}
              className="p-0.5 rounded-md text-[var(--app-label)] hover:text-[var(--app-text)] hover:bg-[var(--app-hover)] transition-colors cursor-pointer"
              aria-label="Resume options"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>

            {menuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 bottom-full mb-1 z-30 w-44 rounded-xl bg-[var(--app-card)] border border-[var(--app-border-strong)] shadow-xl p-1 text-[12px] animate-in fade-in zoom-in-95 duration-100"
              >
                {onDownload && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onDownload();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[var(--app-text)] hover:bg-[var(--app-hover)] text-left cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[var(--app-label)]" />
                    <span>Download PDF</span>
                  </button>
                )}
                {!isPrimary && onSelectPrimary && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSelectPrimary();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[var(--app-text)] hover:bg-[var(--app-hover)] text-left cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#64748b] dark:text-[#a1a1aa]" />
                    <span>Make Primary</span>
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 text-left cursor-pointer border-t border-[var(--app-border)] mt-1 pt-1"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#64748b] dark:text-[#a1a1aa]">
          <span className="truncate">{formattedDate}</span>
          {isPrimary && (
            <span className="text-[9.5px] font-semibold text-[#0f172a] dark:text-[#f4f4f5]">
              Active Base
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

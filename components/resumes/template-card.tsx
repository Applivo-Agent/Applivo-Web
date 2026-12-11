"use client";

import React from "react";
import { Check, Lock, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { TemplatePreviewCanvas, TemplateCreatorAvatar } from "./template-preview-canvas";

export interface TemplateItem {
  id: string;
  name: string;
  displayName: string;
  creator?: string;
  publishedText?: string;
  category?: string;
  style?: string;
  industry?: string;
  tier?: string;
  isAiGenerated?: boolean;
  isAtsFriendly?: boolean;
  isPopular?: boolean;
  previewImgUrl?: string;
  description?: string;
}

interface TemplateCardProps {
  template: TemplateItem;
  isSelected: boolean;
  isLocked?: boolean;
  onSelect: () => void;
  onPreview?: () => void;
}

export function TemplateCard({
  template,
  isSelected,
  isLocked = false,
  onSelect,
  onPreview,
}: TemplateCardProps) {
  const isCreatedByPerson =
    template.creator &&
    !template.creator.toLowerCase().includes("applivo") &&
    !template.creator.toLowerCase().includes("gary stewart");

  return (
    <div
      onClick={!isLocked ? onSelect : undefined}
      className={cn(
        "group relative flex flex-col justify-between rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden",
        "w-full p-2.5 bg-[#f4f5f7] dark:bg-[#18181b] shadow-2xs",
        isSelected
          ? "border-[#0f172a] dark:border-[#ffffff] ring-1.5 ring-[#0f172a]/15 dark:ring-white/20 shadow-xs"
          : "border-[#e2e4e8] dark:border-white/10 hover:border-[#d4d4d8] dark:hover:border-white/25 hover:-translate-y-0.5 hover:shadow-xs"
      )}
    >
      {/* ── Top Area: Resume Document Preview (Forma Landscape Compact Aspect Ratio) ── */}
      <div className="relative aspect-[1.58/1] w-full rounded-lg overflow-hidden bg-[#ffffff] shadow-2xs border border-neutral-200/70 dark:border-white/10">
        <TemplatePreviewCanvas
          templateKey={template.name}
          isLocked={isLocked}
        />

        {/* Selected Badge (Small & unobtrusive) */}
        {isSelected && (
          <div className="absolute top-1.5 right-1.5 z-10 bg-[#0f172a] text-[#ffffff] dark:bg-[#ffffff] dark:text-[#0f172a] px-1.5 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1 shadow-2xs">
            <Check className="w-2.5 h-2.5 stroke-[3]" />
            <span>Selected</span>
          </div>
        )}

        {/* Locked Overlay */}
        {isLocked && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px] flex flex-col items-center justify-center p-2 z-20">
            <div className="bg-[var(--app-card)] border border-[var(--app-border-strong)] px-2.5 py-1 rounded-lg text-center shadow-md">
              <Lock className="w-3 h-3 text-[var(--app-text)] mx-auto mb-0.5" />
              <span className="text-[9px] font-bold text-[var(--app-text)] uppercase tracking-wider">
                {template.tier || "PRO"} Access
              </span>
            </div>
          </div>
        )}

        {/* Hover Action Overlay */}
        {!isLocked && (
          <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-1.5 p-1.5 z-10 backdrop-blur-[1px]">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className="px-2.5 py-1 rounded-md bg-[#0f172a] text-[#ffffff] dark:bg-[#ffffff] dark:text-[#0f172a] text-[11px] font-semibold shadow-2xs hover:opacity-90 transition-opacity cursor-pointer"
            >
              {isSelected ? "Active" : "Use Template"}
            </button>
            {onPreview && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPreview();
                }}
                className="px-2 py-1 rounded-md bg-[#ffffff]/95 text-[#0f172a] text-[11px] font-semibold shadow-2xs hover:bg-[#ffffff] transition-colors cursor-pointer flex items-center gap-1"
              >
                <Eye className="w-2.5 h-2.5" />
                <span>Preview</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Bottom Metadata Area (Matching Forma Compact Screenshot) ── */}
      <div className="pt-2 px-0.5 space-y-0.5">
        <h4
          className="font-semibold text-[12.5px] text-[#0f172a] dark:text-[#f4f4f5] transition-colors truncate leading-tight"
          title={template.displayName}
        >
          {template.displayName}
        </h4>

        <div className="flex items-center gap-1 text-[11px] text-[#64748b] dark:text-[#a1a1aa] truncate">
          {isCreatedByPerson ? (
            <div className="flex items-center gap-1 truncate">
              <TemplateCreatorAvatar name={template.creator} />
              <span className="truncate">{template.creator}</span>
            </div>
          ) : (
            <span className="truncate">
              {template.publishedText || "Published today"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

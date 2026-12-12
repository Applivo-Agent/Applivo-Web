"use client";

import { cn } from "@/lib/utils";
import { ReactNode } from "react";

/** Shared control styling so every select/input in Settings has the same size, border and focus state. */
export const selectCls =
  "h-9 w-full sm:w-[240px] max-w-full px-3 bg-transparent border border-[var(--app-border-strong)] rounded-lg text-[13px] text-white focus:outline-none focus:border-zinc-400 transition-colors cursor-pointer";

interface CardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  description?: string;
  /** Kept for call-site compatibility; groups show no icon. */
  icon?: ReactNode;
  action?: ReactNode;
  /** data-setting-id: lets Settings search scroll to and highlight this group. */
  anchor?: string;
}

/** One settings group: title and a short explanation, then its controls in one quiet rounded list. */
export function SettingCard({ children, className, title, description, icon: _icon, action, anchor }: CardProps) {
  return (
    <section data-setting-id={anchor} className={cn("mb-9 last:mb-0", className)}>
      {(title || description || action) && (
        <div className="mb-3 flex items-end justify-between gap-4 px-0.5">
          <div className="min-w-0">
            {title && <h3 className="text-[13.5px] font-medium text-white">{title}</h3>}
            {description && <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-500">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className="min-w-0 rounded-xl border border-[var(--app-border)] bg-[var(--app-card,transparent)] px-4 py-3.5">{children}</div>
    </section>
  );
}

interface RowProps {
  label: string;
  description?: string;
  children: ReactNode;
  className?: string;
  anchor?: string;
}

export function SettingRow({ label, description, children, className, anchor }: RowProps) {
  return (
    <div data-setting-id={anchor} className={cn("flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-6 py-3.5 border-b border-[var(--app-border)] first:pt-0 last:border-0 last:pb-0", className)}>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-white">{label}</p>
        {description && <p className="text-[13px] text-zinc-500 mt-0.5 leading-relaxed">{description}</p>}
      </div>
      <div className="shrink-0 sm:ml-auto">{children}</div>
    </div>
  );
}

interface SectionProps {
  children: ReactNode;
  className?: string;
}

export function SettingSection({ children, className }: SectionProps) {
  return <div className={cn("", className)}>{children}</div>;
}

/** Small note for preferences that are stored only in this browser. */
export function DeviceOnly() {
  return <span className="ml-2 text-[11px] font-normal text-zinc-600">This device only</span>;
}

import React from "react";
import { cn } from "@/lib/utils";

export interface TabItem<T extends string = string> {
  id: T;
  label: React.ReactNode;
  badge?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}

export function UnderlineTabs<T extends string = string>({
  tabs,
  active,
  onChange,
  className,
}: {
  tabs: readonly TabItem<T>[] | readonly T[];
  active: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  const normalizedTabs: TabItem<T>[] = tabs.map((t) =>
    typeof t === "string" ? { id: t as T, label: t } : (t as TabItem<T>)
  );

  return (
    <div
      role="tablist"
      className={cn(
        "flex items-center gap-1 border-b border-white/[0.06] overflow-x-auto no-scrollbar",
        className
      )}
    >
      {normalizedTabs.map((t) => {
        const isSelected = t.id === active;
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(t.id)}
            className={cn(
              "relative flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 outline-none whitespace-nowrap -mb-px",
              isSelected
                ? "text-white font-semibold"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.02]"
            )}
          >
            {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
            <span>{t.label}</span>
            {t.badge && <span className="ml-1">{t.badge}</span>}
            {isSelected && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-white rounded-full"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

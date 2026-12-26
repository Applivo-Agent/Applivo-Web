import React from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  badge?: React.ReactNode;
  toolbar?: React.ReactNode;
  tabs?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  badge,
  toolbar,
  tabs,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("space-y-2.5 mb-3", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-[16px] font-semibold leading-6 text-white tracking-tight truncate">
              {title}
            </h1>
            {badge}
          </div>
          {description && (
            <p className="mt-0.5 text-[12px] text-zinc-400">
              {description}
            </p>
          )}
        </div>

        {toolbar && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {toolbar}
          </div>
        )}
      </div>

      {tabs && <div className="pt-0.5">{tabs}</div>}
    </div>
  );
}

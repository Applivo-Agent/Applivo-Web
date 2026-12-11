import React from "react";
import { FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }>;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = FolderOpen,
  title = "No data found",
  description = "There are no matching items for this view or query.",
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-6 px-4 text-center rounded-xl bg-white/[0.015] border border-dashed border-white/[0.06]",
        className
      )}
    >
      <div className="w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-400 mb-2">
        <Icon className="w-4 h-4 text-zinc-400" />
      </div>
      <h4 className="text-[13px] font-semibold text-white mb-0.5">
        {title}
      </h4>
      <p className="text-[11.5px] font-normal text-zinc-500 max-w-sm mb-2 leading-tight">
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
}

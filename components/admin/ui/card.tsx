import React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "nested" | "ghost";
  hover?: boolean;
}

export function Card({
  children,
  className,
  variant = "default",
  hover = false,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border transition-colors duration-150",
        variant === "default" && "bg-[var(--app-card)] border-[var(--app-border)] p-3.5",
        variant === "nested" && "bg-[var(--app-nested,#18181b)] border-[var(--app-border)] p-3",
        variant === "ghost" && "bg-transparent border-white/[0.06] p-3.5",
        hover && "hover:border-white/[0.12] hover:bg-white/[0.02]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  description,
  badge,
  action,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3 mb-2.5", className)}>
      <div className="min-w-0 space-y-0.5">
        <div className="flex items-center gap-2">
          <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-zinc-200 truncate">
            {title}
          </h3>
          {badge}
        </div>
        {description && (
          <p className="text-[11.5px] font-normal text-zinc-500 truncate max-w-xl">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
    </div>
  );
}

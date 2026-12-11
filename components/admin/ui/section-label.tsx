import React from "react";
import { cn } from "@/lib/utils";

export function SectionLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "text-[11px] font-medium uppercase tracking-[0.05em] text-zinc-500 select-none block",
        className
      )}
    >
      {children}
    </span>
  );
}

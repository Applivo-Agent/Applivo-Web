"use client";
import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function truncateMiddle(text: string, startLen = 6, endLen = 4): string {
  if (!text) return "—";
  if (text.length <= startLen + endLen + 2) return text;
  return `${text.slice(0, startLen)}…${text.slice(-endLen)}`;
}

export function CopyId({
  id,
  truncate = true,
  startLen = 6,
  endLen = 4,
  label = "ID",
  className,
}: {
  id: string | null | undefined;
  truncate?: boolean;
  startLen?: number;
  endLen?: number;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  if (!id) return <span className="text-zinc-500 tabular-nums text-[11px]">—</span>;

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      toast.success(`${label} copied to clipboard`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const displayText = truncate ? truncateMiddle(id, startLen, endLen) : id;

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Click to copy: ${id}`}
      className={cn(
        "group inline-flex items-center gap-1 tabular-nums text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer select-all",
        className
      )}
    >
      <span className="truncate">{displayText}</span>
      <span className="shrink-0 p-0.5 rounded text-zinc-500 group-hover:text-zinc-300">
        {copied ? (
          <Check className="w-3 h-3 text-emerald-400" />
        ) : (
          <Copy className="w-3 h-3 opacity-60 group-hover:opacity-100" />
        )}
      </span>
    </button>
  );
}

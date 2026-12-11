"use client";
import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: string;
  className?: string;
}

export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = "max-w-xl",
  className,
}: DrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity duration-200"
      onClick={onClose}
    >
      <div
        ref={drawerRef}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "w-full h-full bg-[var(--sx-bg-121214)] border-l border-[var(--app-border)] shadow-2xl flex flex-col animate-in slide-in-from-right duration-200",
          width,
          className
        )}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--app-border)] bg-[var(--app-card)]">
          <div className="min-w-0 pr-4 space-y-0.5">
            <h2 className="text-[14px] font-semibold text-white tracking-normal truncate">
              {title}
            </h2>
            {description && (
              <p className="text-[12px] text-zinc-400 truncate">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="h-8 w-8 flex items-center justify-center rounded-md text-zinc-400 hover:text-white hover:bg-white/5 transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-[13px]">
          {children}
        </div>

        {/* Drawer Footer */}
        {footer && (
          <div className="p-3.5 border-t border-[var(--app-border)] bg-[var(--app-card)] flex items-center justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function DrawerStatTile({
  label,
  value,
  sub,
  tone,
  className,
}: {
  label: string;
  value: React.ReactNode;
  sub?: string;
  tone?: "good" | "warn" | "bad";
  className?: string;
}) {
  return (
    <div className={cn("p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06]", className)}>
      <div className="text-[11px] font-normal text-zinc-400 truncate">{label}</div>
      <div
        className={cn(
          "text-[15px] font-semibold text-white tabular-nums mt-0.5 leading-tight",
          tone === "good" && "text-emerald-400",
          tone === "warn" && "text-amber-400",
          tone === "bad" && "text-rose-400"
        )}
      >
        {value}
      </div>
      {sub && <div className="text-[10.5px] text-zinc-500 mt-0.5 truncate">{sub}</div>}
    </div>
  );
}

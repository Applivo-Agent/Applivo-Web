"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Loader2, X } from "lucide-react";
import { Dialog, DialogDescription, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

/* One look for the Connections page: the tiles, the detail page and every window use what is defined here. */

export const primaryBtn =
  "h-9 px-3.5 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--app-text)] text-[13px] font-semibold text-[var(--app-card)] hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--app-text-dim)]";
export const quietBtn =
  "h-9 px-3.5 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--app-border-strong)] bg-transparent text-[13px] font-medium text-[var(--app-text)] hover:bg-[var(--app-nested)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--app-text-dim)]";
/** A raised box inside a window. */
export const box = "rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)]";
/** Rows inside a box, with a line between them. */
export const row = "border-b border-[var(--app-border-strong)] last:border-0 px-3 py-2.5 text-[13px] text-[var(--app-text)]";
/** Text inputs and drop-downs. */
export const field =
  "h-9 w-full min-w-0 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] px-3 text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-text-dim)] disabled:opacity-60";
export const label = "text-[13px] font-medium text-[var(--app-text)]";
export const hint = "text-[12px] leading-[18px] text-[var(--app-text-dim)]";
/** One option of a small set, such as 30 / 45 / 60 minutes. */
export const choice = (on: boolean) =>
  cn(
    "rounded-lg border text-[13px] transition-colors",
    on
      ? "border-[var(--app-text)] bg-[var(--app-nested)] text-[var(--app-text)]"
      : "border-[var(--app-border-strong)] text-[var(--app-text-dim)] hover:bg-[var(--app-nested)] hover:text-[var(--app-text)]"
  );

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean };

export function PrimaryButton({ busy, disabled, className, children, ...props }: ButtonProps) {
  return (
    <button type="button" disabled={disabled || busy} className={cn(primaryBtn, className)} {...props}>
      {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
      {children}
    </button>
  );
}

export function QuietButton({ busy, disabled, className, children, ...props }: ButtonProps) {
  return (
    <button type="button" disabled={disabled || busy} className={cn(quietBtn, className)} {...props}>
      {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
      {children}
    </button>
  );
}

export function Tick({ className, ...props }: React.ComponentProps<typeof Checkbox>) {
  return (
    <Checkbox
      className={cn(
        "rounded-[4px] border-[var(--app-text-dim)] shadow-none data-[state=checked]:border-[var(--app-text)] data-[state=checked]:bg-[var(--app-text)] data-[state=checked]:text-[var(--app-card)]",
        className
      )}
      {...props}
    />
  );
}

export function Loading({ text }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-10 text-[var(--app-text-dim)]" role="status">
      <Loader2 className="w-5 h-5 animate-spin" />
      <span className={text ? "text-[13px]" : "sr-only"}>{text ?? "Loading"}</span>
    </div>
  );
}

const WIDTH = { sm: "max-w-[460px]", md: "max-w-[560px]", lg: "max-w-[620px]" };

interface ConnectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  logo?: string;
  title: string;
  description: React.ReactNode;
  size?: keyof typeof WIDTH;
  /** Stays visible below the content while it scrolls. */
  footer?: React.ReactNode;
  children?: React.ReactNode;
}

export function ConnectionDialog({ open, onOpenChange, logo, title, description, size = "sm", footer, children }: ConnectionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        {/* Dims the page in both themes. The shared overlay turns white in the light theme. */}
        <DialogOverlay className="bg-[rgba(0,0,0,0.5)] backdrop-blur-none" />
        <DialogPrimitive.Content
          className={cn(
            "fixed left-1/2 top-1/2 z-50 flex max-h-[88vh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-card)] text-[var(--app-text)] shadow-[var(--shadow-float)] focus:outline-none",
            WIDTH[size]
          )}
        >
          <div className="flex shrink-0 items-start gap-3 border-b border-[var(--app-border)] p-4 pr-12">
            {logo && (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo} alt="" className="h-full w-full object-contain" />
              </div>
            )}
            <div className="min-w-0">
              <DialogTitle className="text-[15px] font-semibold leading-5 tracking-tight text-[var(--app-text)]">{title}</DialogTitle>
              <DialogDescription className={cn(hint, "mt-0.5")}>{description}</DialogDescription>
            </div>
            <DialogPrimitive.Close
              aria-label="Close"
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--app-text-dim)] transition-colors hover:bg-[var(--app-nested)] hover:text-[var(--app-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--app-text-dim)]"
            >
              <X className="h-4 w-4" />
            </DialogPrimitive.Close>
          </div>
          {children && <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">{children}</div>}
          {footer && <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[var(--app-border)] p-4">{footer}</div>}
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}

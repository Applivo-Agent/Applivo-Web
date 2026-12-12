import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type HeadingProps = {
  icon: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  /** Optional second, smaller line under the description. */
  note?: ReactNode;
};

/** Left half of the page header (icon tile, title, description) for pages that lay out their own actions. */
export function PageIntroHeading({ icon: Icon, title, description, note }: HeadingProps) {
  return (
    <div className="flex min-w-0 items-center gap-3.5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] shadow-[0_2px_6px_rgba(0,0,0,0.08)]">
        <Icon className="h-5 w-5 text-[var(--app-text-dim)]" strokeWidth={1.75} aria-hidden />
      </div>
      <div className="min-w-0">
        <h1 className="text-[20px] font-semibold leading-7 tracking-tight text-[var(--app-text)]">{title}</h1>
        {description && <p className="mt-0.5 text-[13px] text-[var(--app-text-dim)]">{description}</p>}
        {note && <p className="mt-0.5 text-[12px] text-[var(--app-text-dim)]">{note}</p>}
      </div>
    </div>
  );
}

/** The one page header used across the signed-in app: icon tile, title, a short line under it, and optional actions
 *  on the right. Every page uses this so titles look the same everywhere. */
export function PageIntro({ actions, className, ...heading }: HeadingProps & { actions?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", className)}>
      <PageIntroHeading {...heading} />
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

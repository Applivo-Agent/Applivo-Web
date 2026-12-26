import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AttentionItem {
  id: string;
  tag: string;
  severity: "critical" | "warning" | "info";
  title: string;
  detail: string;
  action?: { label: string; href: string };
}

const TONE = {
  critical: { badge: "bg-rose-500/80 text-white", tag: "bg-rose-500/10 text-rose-300", link: "text-rose-300" },
  warning: { badge: "bg-amber-500/80 text-black", tag: "bg-amber-500/10 text-amber-300", link: "text-amber-300" },
  info: { badge: "bg-sky-500/80 text-black", tag: "bg-sky-500/10 text-sky-300", link: "text-sky-300" },
};

/** "Needs your attention": only real, currently-true conditions; renders a single calm line when there are none. */
export function AttentionStrip({ items }: { items: AttentionItem[] }) {
  return (
    <section className="rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] p-3.5">
      <div className="flex items-center gap-2 mb-2.5">
        <h3 className="text-[13px] font-semibold text-white">Needs your attention</h3>
        {items.length > 0 && (
          <span className="h-[18px] px-1.5 rounded-md bg-rose-500/10 text-rose-300 text-[11px] font-medium inline-flex items-center">{items.length} open</span>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-[11px] text-zinc-500">Nothing needs attention right now.</p>
      ) : (
        <div className={`grid gap-2.5 sm:grid-cols-2 ${items.length >= 4 ? "xl:grid-cols-4" : items.length === 3 ? "xl:grid-cols-3" : ""}`}>
          {items.map((it, i) => {
            const t = TONE[it.severity];
            return (
              <div key={it.id} className="rounded-lg border border-[var(--app-border)] bg-transparent p-3 flex flex-col gap-1.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={cn("h-[18px] w-[18px] rounded text-[11px] font-semibold inline-flex items-center justify-center", t.badge)}>{i + 1}</span>
                  <span className={cn("h-[18px] px-1.5 rounded text-[11px] font-medium inline-flex items-center", t.tag)}>{it.tag}</span>
                </div>
                <div className="text-[12px] font-medium text-zinc-100 line-clamp-2">{it.title}</div>
                <p className="text-[11px] text-zinc-400 leading-snug line-clamp-2 min-h-[32px]">{it.detail}</p>
                {it.action && (
                  <Link href={it.action.href} className={cn("inline-flex items-center gap-1 text-[11px] font-medium hover:underline", t.link)}>
                    {it.action.label} <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

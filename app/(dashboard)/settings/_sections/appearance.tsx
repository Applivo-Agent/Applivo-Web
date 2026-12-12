"use client";

import { useRef } from "react";
import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { Note } from "@/components/settings/controls";
import { cn } from "@/lib/utils";
import { useThemePreference } from "@/lib/theme-client";
import type { ThemePreference } from "@/lib/theme";

/* Fixed palettes for the previews: a preview shows what that theme looks like, whatever theme is active now. */
const LIGHT = { desk: "#E9E9EC", canvas: "#F6F6F7", side: "#FFFFFF", card: "#FFFFFF", line: "#E4E4E7", strong: "#27272A", soft: "#D4D4D8" };
const DARK = { desk: "#0C0C0C", canvas: "#1A1A1A", side: "#141414", card: "#242424", line: "#333333", strong: "#EDEDED", soft: "#4A4A4A" };

/** A small app window that starts inside the frame and runs off its right and bottom edges. */
function Preview({ p }: { p: typeof LIGHT }) {
  return (
    <div className="absolute inset-0" style={{ background: p.desk }}>
      <div className="absolute -bottom-px -right-px left-[14%] top-[18%] flex overflow-hidden rounded-tl-[10px]" style={{ background: p.canvas, border: `1px solid ${p.line}` }}>
        <div className="w-[30%] space-y-[7px] px-2.5 pt-3" style={{ background: p.side, borderRight: `1px solid ${p.line}` }}>
          <div className="mb-3 h-2.5 w-2.5 rounded-[3px]" style={{ background: p.strong }} />
          {[80, 62, 72, 54].map((w) => <div key={w} className="h-[3px] rounded-full" style={{ background: p.soft, width: `${w}%` }} />)}
        </div>
        <div className="flex-1 pl-3 pt-3">
          <div className="h-[5px] w-2/5 rounded-full" style={{ background: p.strong }} />
          <div className="mt-2 h-[3px] w-3/5 rounded-full" style={{ background: p.soft }} />
          <div className="mt-3.5 h-full rounded-tl-md p-2.5" style={{ background: p.card, borderTop: `1px solid ${p.line}`, borderLeft: `1px solid ${p.line}` }}>
            {[70, 88, 56].map((w) => <div key={w} className="mb-[7px] h-[3px] rounded-full" style={{ background: p.soft, width: `${w}%` }} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

const OPTIONS: { value: ThemePreference; label: string; icon: LucideIcon }[] = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

export function AppearanceSection() {
  const { mounted, preference, setPreference, enabled } = useThemePreference();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current: ThemePreference | null = !mounted ? null : enabled ? preference : "dark";

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const move = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!move) return;
    e.preventDefault();
    const next = (i + move + OPTIONS.length) % OPTIONS.length;
    setPreference(OPTIONS[next].value);
    refs.current[next]?.focus();
  };

  return (
    <section data-setting-id="theme">
      <h3 className="text-[13.5px] font-medium text-white">Theme</h3>
      <p className="mt-0.5 text-[12.5px] text-zinc-500">System matches your device. Your choice is saved to your account.</p>
      {!enabled && <div className="mt-3"><Note tone="warn">Theme switching is turned off in this build, so Applivo always shows the dark theme.</Note></div>}

      <div role="radiogroup" aria-label="Theme" className="mt-5 grid grid-cols-3 gap-2 sm:gap-5">
        {OPTIONS.map((o, i) => {
          const selected = current === o.value;
          const Icon = o.icon;
          return (
            <button
              key={o.value} ref={(el) => { refs.current[i] = el; }} type="button" role="radio" aria-checked={selected} disabled={!enabled}
              tabIndex={selected || (current === null && i === 0) ? 0 : -1}
              onClick={() => setPreference(o.value)} onKeyDown={(e) => onKey(e, i)}
              className="group rounded-[14px] text-left disabled:cursor-not-allowed"
            >
              <span
                className={cn(
                  "block rounded-[14px] border-2 p-[3px] transition-colors",
                  selected ? "border-[var(--app-text)]" : "border-transparent group-hover:border-[var(--app-border-strong)]"
                )}
              >
                <span className="relative block aspect-[16/11] overflow-hidden rounded-[9px] ring-1 ring-inset ring-[var(--app-border)]" aria-hidden>
                  {o.value === "system" ? (
                    <>
                      <Preview p={LIGHT} />
                      <span className="absolute inset-0" style={{ clipPath: "inset(0 0 0 50%)" }}><Preview p={DARK} /></span>
                    </>
                  ) : <Preview p={o.value === "light" ? LIGHT : DARK} />}
                </span>
              </span>
              <span className={cn("mt-2.5 flex items-center justify-center gap-2 text-[13px] transition-colors", selected ? "font-medium text-white" : "text-zinc-400 group-hover:text-zinc-100")}>
                <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                {o.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

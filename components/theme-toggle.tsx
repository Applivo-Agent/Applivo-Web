"use client";
import { Moon, Sun } from "lucide-react";
import { usePathname } from "next/navigation";
import { useThemePreference } from "@/lib/theme-client";
import { isThemedPath } from "@/lib/theme";

/**
 * Header switch in a frosted-glass style: a translucent rounded track holding a moon (dark) and a sun (light), with a brighter
 * glass knob sliding behind the active icon. The look is driven by the `html.light` class, so it is correct on first paint with
 * no hydration mismatch; state comes from the same provider as Settings.
 */
export function ThemeToggle() {
  const { mounted, resolved, setPreference, enabled } = useThemePreference();
  const pathname = usePathname();
  if (!enabled || !isThemedPath(pathname)) return null;   // staged behind NEXT_PUBLIC_THEME_SWITCH
  const next = resolved === "dark" ? "light" : "dark";
  const label = mounted ? `Switch to ${next} theme` : "Switch theme";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={mounted ? resolved === "light" : false}
      aria-label={label}
      title={label}
      onClick={() => setPreference(next)}
      className="group relative inline-flex h-8 w-[62px] shrink-0 items-center rounded-[11px] border border-[#ffffff]/[0.14] bg-[#ffffff]/[0.07] p-[3px] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-1px_0_rgba(0,0,0,0.25),0_4px_14px_-4px_rgba(0,0,0,0.6)] backdrop-blur-md outline-none transition-colors duration-200 motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] [html.light_&]:border-[#0f0f11]/[0.1] [html.light_&]:bg-[#0f0f11]/[0.04] [html.light_&]:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_14px_-6px_rgba(15,15,17,0.2)]"
    >
      <span
        aria-hidden="true"
        className="absolute left-[3px] top-[3px] h-[24px] w-[27px] rounded-[8px] border border-[#ffffff]/[0.22] bg-[linear-gradient(180deg,rgba(255,255,255,0.22),rgba(255,255,255,0.08))] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_6px_rgba(0,0,0,0.35)] backdrop-blur-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none [html.light_&]:translate-x-[27px] [html.light_&]:border-[#0f0f11]/[0.08] [html.light_&]:bg-[linear-gradient(180deg,#ffffff,#f4f4f5)] [html.light_&]:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_2px_6px_rgba(15,15,17,0.15)]"
      />
      <span aria-hidden="true" className="relative z-10 flex h-full w-full items-center">
        <span className="flex h-full flex-1 items-center justify-center text-[#ffffff] transition-opacity [html.light_&]:text-[#3f3f46] [html.light_&]:opacity-45">
          <Moon className="h-3.5 w-3.5" strokeWidth={1.9} />
        </span>
        <span className="flex h-full flex-1 items-center justify-center text-[#ffffff] opacity-45 transition-opacity [html.light_&]:text-[#18181b] [html.light_&]:opacity-100">
          <Sun className="h-3.5 w-3.5" strokeWidth={1.9} />
        </span>
      </span>
    </button>
  );
}

"use client";
import React from "react";
import Link from "next/link";
import { HeartPulse, Gauge, ArrowRight, ToggleLeft } from "lucide-react";
import { Card, CardHeader } from "./ui/card";

export function SettingsTab() {
  return (
    <div className="space-y-4 animate-in fade-in duration-150 max-w-4xl">
      <div>
        <h1 className="text-[length:var(--fs-title)] font-normal leading-7 text-white tracking-[-0.01em]">Platform Configuration</h1>
        <p className="text-[12px] text-zinc-400 mt-0.5 truncate">
          Core settings and environment toggles for Applivo platform operations.
        </p>
      </div>

      <Card>
        <CardHeader
          title="Administrative Settings"
          description="Console configuration transparency"
        />

        <div className="p-3.5 rounded-lg bg-[var(--app-card)] border border-[var(--app-border-strong)] space-y-2.5">
          <p className="text-[13px] text-zinc-400 leading-normal">
            This page is read-only on purpose: a setting appears here as editable only when server code actually reads it, validates it and audits the change.
            Today that is limited to the places linked below.
          </p>
          <ul className="text-[12px] text-zinc-400 list-disc pl-5 space-y-1" data-testid="settings-sources">
            <li><b className="text-zinc-300">Editable, audited:</b> feature flags that are enforced in code (Feature Flags) and daily AI spend caps (AI Budgets &amp; Limits).</li>
            <li><b className="text-zinc-300">Managed in the server environment, never shown or editable here:</b> provider API keys, payment gateway credentials, email and Telegram credentials, the campaign sending switch (<code>COMMS_BULK_SEND_ENABLED</code>), logging and database settings. Changing them needs a deploy or restart.</li>
            <li><b className="text-zinc-300">Not available:</b> Maintenance Mode (no enforcement point exists yet, so it cannot be toggled).</li>
          </ul>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1.5">
            <Link
              href="/admin/health"
              className="flex items-center justify-between p-2.5 rounded-md bg-[var(--app-nested)] hover:bg-white/[0.05] border border-[var(--app-border)] transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-400">
                  <HeartPulse className="h-3.5 w-3.5" />
                </div>
                <div>
                  <div className="text-[13px] font-medium text-white group-hover:text-emerald-300 transition-colors">
                    System Health
                  </div>
                  <div className="text-[11px] text-zinc-500">Live service probes</div>
                </div>
              </div>
              <ArrowRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-white transition-colors" />
            </Link>

            <Link
              href="/admin/features"
              className="flex items-center justify-between p-2.5 rounded-md bg-[var(--app-nested)] hover:bg-white/[0.05] border border-[var(--app-border)] transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-md bg-white/[0.04] text-zinc-300">
                  <ToggleLeft className="h-3.5 w-3.5" />
                </div>
                <div>
                  <div className="text-[13px] font-medium text-white transition-colors">Feature Flags</div>
                  <div className="text-[11px] text-zinc-500">Only flags enforced in code</div>
                </div>
              </div>
              <ArrowRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-white transition-colors" />
            </Link>

            <Link
              href="/admin/ai/budgets"
              className="flex items-center justify-between p-2.5 rounded-md bg-[var(--app-nested)] hover:bg-white/[0.05] border border-[var(--app-border)] transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-md bg-white/[0.04] text-zinc-300">
                  <Gauge className="h-3.5 w-3.5" />
                </div>
                <div>
                  <div className="text-[13px] font-medium text-white group-hover:text-white transition-colors">
                    AI Budgets &amp; Limits
                  </div>
                  <div className="text-[11px] text-zinc-500">Daily caps and reservations</div>
                </div>
              </div>
              <ArrowRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-white transition-colors" />
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}

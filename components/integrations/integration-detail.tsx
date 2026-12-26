"use client";

import { ArrowLeft, CalendarClock, CheckCircle2, KeyRound, Layers, Lock, ShieldCheck, UserRound } from "lucide-react";
import { INTEGRATION_GUIDES } from "@/lib/integrations/guides";
import { permissionsInWords } from "@/lib/integrations/permissions";
import type { IntegrationItem } from "@/lib/api";
import { IntegrationActions, STATUS_LOOKUP } from "./integration-card";
import { cn } from "@/lib/utils";

interface Props {
  item: IntegrationItem;
  connecting?: boolean;
  onBack: () => void;
  onConnect: (item: IntegrationItem) => void;
  onManage: (item: IntegrationItem) => void;
  onShowSetup: (item: IntegrationItem) => void;
  onDisconnect: (item: IntegrationItem) => void;
  onCheckHealth: (item: IntegrationItem) => void;
}

const fmt = (v?: string) => (v ? new Date(v).toLocaleString() : "");

type Icon = React.ComponentType<{ className?: string }>;

/** Overview on the left, actions and facts on the right. Shared with the browser extension's page. */
export function DetailLayout({ name, logo, description, onBack, aside, safety = "Access tokens are encrypted at rest and never exposed to your browser. You can revoke access at any time.", children }: {
  name: string; logo: string; description: string; onBack: () => void; aside: React.ReactNode; safety?: string; children: React.ReactNode;
}) {
  return (
    <div className="dash-page space-y-6">
      <nav className="flex items-center gap-2 text-[13px] text-zinc-400">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />Connections
        </button>
        <span className="text-zinc-600">/</span>
        <span className="text-white">{name}</span>
      </nav>

      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] p-2 flex items-center justify-center shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="" className="w-full h-full object-contain" />
        </div>
        <div className="min-w-0">
          <h1 className="text-[20px] leading-7 font-semibold tracking-tight text-[var(--app-text)]">{name}</h1>
          <p className="mt-1 text-[13px] text-[var(--app-text-dim)]">{description}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] items-start">
        <div className="min-w-0 space-y-7 pt-1">
          {children}
          <p className="flex items-center gap-2 text-[11px] text-zinc-500">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            {safety}
          </p>
        </div>
        <aside className="rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-card)] p-4 space-y-4 lg:sticky lg:top-4">{aside}</aside>
      </div>
    </div>
  );
}

/** Hub-style detail of one connection. */
export function IntegrationDetail({ item, connecting, onBack, ...handlers }: Props) {
  const meta = STATUS_LOOKUP[item.status] ?? STATUS_LOOKUP.not_connected;
  const guide = INTEGRATION_GUIDES[item.id];
  const permissions = permissionsInWords(item.granted_scopes);
  return (
    <DetailLayout
      name={item.name}
      logo={item.logo}
      description={item.description}
      onBack={onBack}
      aside={
        <>
          <IntegrationActions item={item} connecting={connecting} {...handlers} />
          <Facts
            status={{ Icon: meta.Icon, label: connecting ? "Connecting…" : meta.label, tone: meta.tone.split(" ")[0] }}
            facts={[
              [Layers, "Category", item.category.replace(/_/g, " ")],
              [UserRound, "Account", item.account_name || item.account_email || item.account_identifier || ""],
              [CalendarClock, "Connected", fmt(item.connected_at)],
              [CalendarClock, "Last sync", fmt(item.last_sync_at)],
            ]}
          />
        </>
      }
    >
      {item.status_message && (
        <p className="rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] px-4 py-3 text-[13px] text-[var(--app-text-dim)]">{item.status_message}</p>
      )}
      <Section title="How it helps your job search">
        <Bullets items={guide?.uses ?? item.capabilities ?? [item.description]} />
      </Section>
      {guide?.steps?.length ? <Section title="How to use it in Applivo"><Steps items={guide.steps} /></Section> : null}
      {guide?.privacy?.length ? <Section title="Your data"><Bullets items={guide.privacy} icon={Lock} /></Section> : null}
      {permissions.length > 0 && <Section title="What you allowed"><Bullets items={permissions} icon={KeyRound} /></Section>}
    </DetailLayout>
  );
}

/** Status line and the known facts; a fact without a value is left out. */
export function Facts({ status, facts }: { status: { Icon: Icon; label: string; tone?: string; spin?: boolean }; facts: [Icon, string, string][] }) {
  return (
    <div className="border-t border-[var(--app-border)] pt-4 space-y-3.5">
      <div className={cn("flex items-center gap-2 text-[13px] text-[var(--app-text)]", status.tone)}>
        <status.Icon className={cn("w-4 h-4", status.spin && "animate-spin")} />{status.label}
      </div>
      {facts.filter(([, , value]) => value).map(([FactIcon, label, value]) => (
        <div key={label} className="flex items-start gap-2.5 text-[13px]">
          <FactIcon className="w-4 h-4 mt-0.5 text-zinc-500 shrink-0" />
          <div className="min-w-0"><div className="text-[12px] text-[var(--app-text-dim)]">{label}</div><div className="mt-0.5 text-[var(--app-text)] break-words">{value}</div></div>
        </div>
      ))}
    </div>
  );
}

export function Steps({ items }: { items: string[] }) {
  return (
    <ol className="space-y-2.5">
      {items.map((step, n) => (
        <li key={step} className="flex gap-3 text-[13px] text-[var(--app-text)]">
          <span className="w-5 h-5 shrink-0 rounded-full border border-[var(--app-border-strong)] text-[11px] font-medium text-[var(--app-text-dim)] flex items-center justify-center tabular-nums">{n + 1}</span>
          <span className="pt-px">{step}</span>
        </li>
      ))}
    </ol>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-[14px] font-semibold text-[var(--app-text)] mb-3">{title}</h2>
      {children}
    </section>
  );
}

export function Bullets({ items, icon: ItemIcon = CheckCircle2 }: { items: string[]; icon?: Icon }) {
  return (
    <ul className="space-y-2.5">
      {items.map((c) => (
        <li key={c} className="flex gap-2.5 text-[13px] text-[var(--app-text)]">
          <ItemIcon className="w-4 h-4 mt-px text-[var(--app-text-dim)] shrink-0" />
          {c}
        </li>
      ))}
    </ul>
  );
}

"use client";

import React, { useState } from "react";
import { UnderlineTabs } from "./ui/tabs";
import { PageHeader } from "./ui/page-header";
import { useFilters, useSummary, fmtUsd, fmtInt, fmtPct, fmtMs } from "./ai/shared";
import { FilterBar } from "./ai/filters";
import { Overview } from "./ai/overview";
import { Trends } from "./ai/trends";
import { Explore } from "./ai/explore";
import { ModelsTable } from "./ai/models-table";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "trends", label: "Trends" },
  { id: "explore", label: "Explore" },
  { id: "models", label: "Models" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function LLMObservability() {
  const [filters, setFilters] = useFilters();
  const [tab, setTab] = useState<TabId>("overview");
  const c = useSummary(filters).data?.current;

  return (
    <div className="space-y-3">
      <PageHeader
        title="AI Observability"
        description={c ? (
          <span>
            {fmtUsd(c.spend_usd)} spend · {fmtInt(c.requests)} requests ·{" "}
            <span className={c.success_rate != null && c.success_rate < 95 ? "text-amber-400" : "text-emerald-400"}>{fmtPct(c.success_rate)} success</span>
            {" "}· p95 {fmtMs(c.latency_p95_ms)}
          </span>
        ) : undefined}
        className="mb-0"
      />
      <FilterBar filters={filters} onChange={setFilters} />
      <UnderlineTabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === "overview" && <Overview filters={filters} />}
      {tab === "trends" && <Trends filters={filters} />}
      {tab === "explore" && <Explore filters={filters} />}
      {tab === "models" && (
        <div className="space-y-2">
          <p className="text-[11px] text-zinc-500">Select a model to filter every tab to it (provider and model filters stay in the URL).</p>
          <ModelsTable filters={filters} onSelect={(m) => { setFilters({ provider: m.provider, model: m.model }); setTab("overview"); }} />
        </div>
      )}
    </div>
  );
}

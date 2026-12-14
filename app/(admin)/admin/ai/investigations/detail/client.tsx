"use client";
import { useSearchParams } from "next/navigation";
import { LangfuseInvestigations } from "@/components/admin/ai/investigations";

export function DetailClient() {
  const id = useSearchParams().get("id") ?? "";
  return <LangfuseInvestigations key={id} initialInvestigationId={decodeURIComponent(id)} />;
}

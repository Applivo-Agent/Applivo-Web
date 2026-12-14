"use client";
import { useSearchParams } from "next/navigation";
import { Traces } from "@/components/admin/ai/traces";

export function DetailClient() {
  const traceId = useSearchParams().get("traceId") ?? "";
  return <Traces key={traceId} initialTraceId={decodeURIComponent(traceId)} />;
}

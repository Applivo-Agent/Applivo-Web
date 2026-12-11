import { Suspense } from "react";
import { AiLogs } from "@/components/admin/ai-logs";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AiLogs />
    </Suspense>
  );
}

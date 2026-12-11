import { Suspense } from "react";
import { DetailClient } from "./client";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <DetailClient />
    </Suspense>
  );
}

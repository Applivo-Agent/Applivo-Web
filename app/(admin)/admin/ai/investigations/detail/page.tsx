import { Suspense } from "react";
import { DetailClient } from "./client";

export const metadata = {
  title: "Investigation Detail — Applivo Admin",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <DetailClient />
    </Suspense>
  );
}

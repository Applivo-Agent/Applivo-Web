import { Suspense } from "react";
import { AdminGuard } from "@/components/admin/admin-guard";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata = { title: "Applivo Admin" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <AdminShell>
        {/* Pages read their search from the URL, which needs a boundary at build time. */}
        <Suspense fallback={null}>{children}</Suspense>
      </AdminShell>
    </AdminGuard>
  );
}

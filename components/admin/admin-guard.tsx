"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

/**
 * Usability guard for the admin workspace. The security boundary is the
 * backend `require_admin` dependency, which protects every /admin API.
 */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();
  const allowed = isAuthenticated && !!user?.is_superuser;

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/admin/login");
    } else if (!user?.is_superuser) {
      router.replace("/admin/login?denied=1");
    }
  }, [isAuthenticated, isLoading, user, router]);

  if (isLoading || !allowed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--app-bg)]">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  return <>{children}</>;
}

"use client";
import { useSearchParams } from "next/navigation";
import { UserDetail } from "@/components/admin/user-detail";

export function DetailClient() {
  const id = useSearchParams().get("id") ?? "";
  return <UserDetail key={id} userId={decodeURIComponent(id)} />;
}

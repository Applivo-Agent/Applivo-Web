"use client";
import { useSearchParams } from "next/navigation";
import { PaymentDetail } from "@/components/admin/payment-detail";

export function DetailClient() {
  const id = useSearchParams().get("id") ?? "";
  return <PaymentDetail key={id} paymentId={decodeURIComponent(id)} />;
}

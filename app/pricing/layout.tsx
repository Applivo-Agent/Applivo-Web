import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://applivo.in").replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Starter ₹199, Pro ₹399, and Premium ₹599 per month. Starter includes a 7-day free trial with automatic applying on Internshala; Pro and Premium add higher daily limits, cover letters, interview prep, and follow-ups.",
  alternates: { canonical: "/pricing" },
};

const PRICING_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Pricing", item: `${SITE_URL}/pricing` },
      ],
    },
    {
      "@type": "SoftwareApplication",
      name: "Applivo",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, Google Chrome",
      offers: [
        { "@type": "Offer", name: "Starter", price: "199", priceCurrency: "INR", billingDuration: "P1M" },
        { "@type": "Offer", name: "Pro", price: "399", priceCurrency: "INR", billingDuration: "P1M" },
        { "@type": "Offer", name: "Premium", price: "599", priceCurrency: "INR", billingDuration: "P1M" },
      ],
    },
  ],
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={PRICING_SCHEMA} />
      {children}
    </>
  );
}

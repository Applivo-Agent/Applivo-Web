import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://applivo.in").replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Contact and support",
  description:
    "Ask about your account, billing, privacy or data export requests, integrations, or an application run that needs attention.",
  alternates: { canonical: "/contact" },
};

const CONTACT_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Contact", item: `${SITE_URL}/contact` },
      ],
    },
    {
      "@type": "ContactPage",
      name: "Contact Applivo",
      url: `${SITE_URL}/contact`,
    },
  ],
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={CONTACT_SCHEMA} />
      {children}
    </>
  );
}

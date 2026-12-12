import { Metadata } from "next";
import { NavBar } from "@/components/NavBar";
import { IntegrationsHub } from "@/components/ainest/IntegrationsHub";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/seo/JsonLd";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://applivo.in").replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Integrations and job sources",
  description:
    "Internshala supports full Chrome Companion automation; Pro and Premium unlock additional assisted boards, Google Workspace sync, calendars, notes, Slack, Telegram, and webhooks.",
  alternates: { canonical: "/integrations" },
};

const INTEGRATIONS_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Integrations", item: `${SITE_URL}/integrations` },
      ],
    },
    {
      "@type": "CollectionPage",
      name: "Applivo Integrations and Job Sources",
      url: `${SITE_URL}/integrations`,
    },
  ],
};

export default function IntegrationsPage() {
  return (
    <div className="public-flat min-h-screen bg-[var(--sx-bg-0a0a0a)] text-white flex flex-col justify-between selection:bg-white/20">
      <JsonLd data={INTEGRATIONS_SCHEMA} />
      <NavBar />
      <main className="flex-1 pt-20 pb-16">
        <IntegrationsHub />
      </main>
      <Footer showCta />
    </div>
  );
}

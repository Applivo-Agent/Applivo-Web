import type { Metadata } from "next";
import { CREATOR_PROFILES, CreatorsNoteView } from "@/components/docs/creators-note";
import { JsonLd } from "@/components/seo/JsonLd";
import { BLOG_AUTHOR } from "@/lib/blog-data";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://applivo.in").replace(/\/$/, "");
const TITLE = "Why I Built Applivo — A Note from Its Creator";
const DESCRIPTION = "The story behind Applivo, why I built it to solve repetitive internship applications, and how I used it in my own journey.";
const PATH = "/docs/creators-note";
const PHOTO = { url: BLOG_AUTHOR.photo, width: 400, height: 400, alt: "Sudharsan, the creator of Applivo" };

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PATH, siteName: "Applivo", type: "article", authors: ["Sudharsan S"], images: [PHOTO] },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION, creator: "@sudharsan_sel", images: [PHOTO.url] },
};

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Docs", item: `${SITE_URL}/docs` },
        { "@type": "ListItem", position: 3, name: "Resources", item: `${SITE_URL}/docs` },
        { "@type": "ListItem", position: 4, name: "Why I built Applivo", item: `${SITE_URL}${PATH}` },
      ],
    },
    {
      "@type": "Article",
      headline: TITLE,
      description: DESCRIPTION,
      author: { "@type": "Person", name: "Sudharsan Selvaraj", jobTitle: "Creator of Applivo", image: `${SITE_URL}${PHOTO.url}`, sameAs: CREATOR_PROFILES.map((s) => s.href) },
      publisher: { "@type": "Organization", name: "Applivo", url: SITE_URL },
      image: `${SITE_URL}${PHOTO.url}`,
      mainEntityOfPage: `${SITE_URL}${PATH}`,
    },
  ],
};

export default function CreatorsNotePage() {
  return (
    <>
      <JsonLd data={schema} />
      <CreatorsNoteView />
    </>
  );
}

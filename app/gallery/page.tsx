import type { Metadata } from "next";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";
import { BlogCta } from "@/components/blog/BlogCta";
import { Gallery } from "@/components/gallery/Gallery";
import { JsonLd } from "@/components/seo/JsonLd";
import { FEATURED_FILM, GALLERY_ITEMS } from "@/lib/gallery-data";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://applivo.in").replace(/\/$/, "");
const DESCRIPTION = "Films, posters and clips from Applivo: the launch film, the Chrome extension in action, and our LinkedIn videos.";

export const metadata: Metadata = {
  title: "Gallery",
  description: DESCRIPTION,
  alternates: { canonical: "/gallery" },
};

const GALLERY_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Gallery", item: `${SITE_URL}/gallery` },
      ],
    },
    { "@type": "CollectionPage", name: "Applivo Gallery", url: `${SITE_URL}/gallery`, description: DESCRIPTION },
    ...[FEATURED_FILM, ...GALLERY_ITEMS].flatMap((i) =>
      i.kind === "film"
        ? [{ "@type": "VideoObject", name: i.title, description: i.description, thumbnailUrl: `${SITE_URL}${i.image}`, contentUrl: `${SITE_URL}${i.src}`, uploadDate: "2026-12-12T00:00:00+05:30", duration: `PT${i.seconds}S` }]
        : [],
    ),
  ],
};

export default function GalleryPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--sx-bg-0a0a0a)] text-white selection:bg-white/20">
      <JsonLd data={GALLERY_SCHEMA} />
      <NavBar />
      <main className="flex-1 overflow-x-clip">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 md:px-8">
          <Gallery />
        </div>
        <div className="border-t border-white/[0.07]">
          <BlogCta />
        </div>
      </main>
      <Footer />
    </div>
  );
}

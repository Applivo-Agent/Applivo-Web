import type { MetadataRoute } from "next";
import { BLOG_ARTICLES } from "@/lib/blog-data";
import { articles as DOC_ARTICLES } from "@/lib/docs/registry";

export const dynamic = "force-static";       // built once; a static export refuses the file without this

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://applivo.in").replace(/\/$/, "");
const DEFAULT_LAST_MODIFIED = new Date("2026-12-12T00:00:00Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: DEFAULT_LAST_MODIFIED, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/pricing`, lastModified: DEFAULT_LAST_MODIFIED, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/integrations`, lastModified: DEFAULT_LAST_MODIFIED, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/blog`, lastModified: DEFAULT_LAST_MODIFIED, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/gallery`, lastModified: DEFAULT_LAST_MODIFIED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/docs`, lastModified: DEFAULT_LAST_MODIFIED, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/contact`, lastModified: DEFAULT_LAST_MODIFIED, changeFrequency: "monthly", priority: 0.6 },
  ];

  const blogRoutes: MetadataRoute.Sitemap = BLOG_ARTICLES.map((post) => {
    const parsed = Date.parse(post.publishedAt);
    return {
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: Number.isNaN(parsed) ? DEFAULT_LAST_MODIFIED : new Date(parsed),
      changeFrequency: "monthly",
      priority: 0.75,
    };
  });

  const docRoutes: MetadataRoute.Sitemap = DOC_ARTICLES.map((doc) => ({
    url: `${SITE_URL}/docs/${doc.slug}`,
    lastModified: DEFAULT_LAST_MODIFIED,
    changeFrequency: doc.group === "resources" ? "monthly" : "weekly",
    priority: doc.slug === "privacy-policy" || doc.slug === "terms-of-use" ? 0.5 : 0.7,
  }));

  return [...staticRoutes, ...blogRoutes, ...docRoutes];
}

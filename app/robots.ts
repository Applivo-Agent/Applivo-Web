import type { MetadataRoute } from "next";

export const dynamic = "force-static";       // built once; a static export refuses the file without this

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://applivo.in").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/pricing", "/integrations", "/blog", "/gallery", "/docs", "/contact"],
        disallow: [
          "/dashboard",
          "/jobs",
          "/applications",
          "/resumes",
          "/analytics",
          "/chat",
          "/messages",
          "/cover-letters",
          "/interviews",
          "/skill-gaps",
          "/follow-ups",
          "/market-insights",
          "/profile",
          "/connections",
          "/subscription",
          "/admin",
          "/onboarding",
          "/extension/",
          "/api/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

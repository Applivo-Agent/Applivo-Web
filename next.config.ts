import type { NextConfig } from "next";
import { version } from "./package.json";
import { urlConfigProblems } from "./lib/url-config";

// Fail the build, not the visitor, on a wrong API address.
const urlProblems = urlConfigProblems({ NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL });
if (urlProblems.length) throw new Error("Invalid URL configuration: " + urlProblems.join("; "));

// Static export for GitHub Pages. The API runs separately (see NEXT_PUBLIC_API_URL).
const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_APP_VERSION: version },
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  productionBrowserSourceMaps: false,
};

export default nextConfig;

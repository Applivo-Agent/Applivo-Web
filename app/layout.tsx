import type { Metadata } from "next";
import { MaintenanceGuard } from "@/components/maintenance-guard";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { contentSecurityPolicy } from "@/lib/csp";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://applivo.in";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Applivo | Find opportunities. Let AI apply for you.",
    template: "%s | Applivo",
  },
  description:
    "AI-powered internship and job application automation for students, fresh graduates, and early-career professionals. Discover roles, score match fit, write grounded screening answers, and apply via Chrome in Review or Authorised auto-submit mode.",
  keywords: [
    "Applivo",
    "AI job application automation",
    "internship application tracker",
    "Internshala auto apply",
    "resume job match score",
    "screening question answers",
    "Chrome application extension",
  ],
  openGraph: {
    title: "Applivo | Your job search. On autopilot.",
    description:
      "Find internships and entry-level roles that fit your resume, draft honest screening answers from real experience, and run applications in your Chrome.",
    url: "/",
    siteName: "Applivo",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@applivo_agent",
    creator: "@applivo_agent",
    title: "Applivo | Your job search. On autopilot.",
    description:
      "AI-powered opportunity discovery, resume fit scoring, screening answer drafting, and Chrome application automation.",
  },
  icons: {
    icon: "/applivo-emblem.webp",
    shortcut: "/applivo-emblem.webp",
    apple: "/applivo-emblem.webp",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      {process.env.NODE_ENV === "production" && (
        <head>
          <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy({ apiUrl: process.env.NEXT_PUBLIC_API_URL, dev: false, meta: true })} />
        </head>
      )}
      <body
        suppressHydrationWarning
        className={`${inter.variable} ${outfit.variable} font-sans antialiased bg-background text-foreground relative`}
      >
        <Providers>
          <MaintenanceGuard />
          {children}
        </Providers>
      </body>
    </html>
  );
}

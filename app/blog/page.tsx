import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";
import { BLOG_ARTICLES, BLOG_CATEGORIES, BLOG_UPDATES } from "@/lib/blog-data";
import { FadeUp, RevealText } from "@/components/blog/BlogMotion";
import { BlogExplorer } from "@/components/blog/BlogExplorer";
import { BlogCta } from "@/components/blog/BlogCta";
import { CategoryTag } from "@/components/blog/PostCard";
import { ArticleCover } from "@/components/blog/ArticleCover";
import { JsonLd } from "@/components/seo/JsonLd";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://applivo.in").replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Product engineering notes and practical internship & job-search guides for students and recent graduates from Applivo.",
  alternates: { canonical: "/blog" },
};

const BLOG_INDEX_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      ],
    },
    {
      "@type": "Blog",
      name: "Applivo Blog",
      url: `${SITE_URL}/blog`,
      description:
        "Product news, engineering notes, and practical application guides for students and early-career job seekers.",
    },
  ],
};

export default function BlogIndexPage() {
  const featured = BLOG_ARTICLES.find((a) => a.featured) ?? BLOG_ARTICLES[0];
  const rest = BLOG_ARTICLES.filter((a) => a.slug !== featured.slug);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--sx-bg-0a0a0a)] text-white selection:bg-white/20">
      <JsonLd data={BLOG_INDEX_SCHEMA} />
      <NavBar />

      <main className="flex-1">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 md:px-8">
          {/* ── Hero ── */}
          <header className="border-b border-white/[0.07] pb-10 pt-[120px] sm:pb-12 sm:pt-[140px]">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <h1 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.04em] sm:text-[34px] lg:text-[38px]">
                <RevealText text="Applivo" className="text-white" />{" "}
                <RevealText text="Blog" className="text-[#77777d] [html.light_&]:text-[#a1a1aa]" delay={0.18} />
              </h1>
              <FadeUp delay={0.35} className="max-w-[380px]">
                <p className="text-[13.5px] leading-[1.6] text-zinc-400">
                  Product news and practical guides for students and recent graduates looking for internships.
                </p>
              </FadeUp>
            </div>
          </header>

          {/* ── Featured ── */}
          <FadeUp className="border-b border-white/[0.07] py-12 sm:py-14">
            <Link href={`/blog/${featured.slug}`} className="group grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
              <div className="order-2 lg:order-1">
                <div className="flex items-center gap-2.5 text-[12.5px] text-zinc-500">
                  <CategoryTag>{featured.category}</CategoryTag>
                  <span>{featured.publishedAt}</span>
                </div>
                <h2 className="mt-4 max-w-[460px] text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-white sm:text-[24px]">
                  {featured.title}
                </h2>
                <p className="mt-3.5 max-w-[440px] text-[13.5px] leading-[1.65] text-zinc-400">{featured.description}</p>
                <span className="mt-6 inline-flex h-9 items-center gap-1.5 rounded-full bg-[#ffffff] px-4 text-[13px] font-medium text-[#0a0a0a] transition-transform group-hover:translate-x-0.5 [html.light_&]:bg-[#0f0f11] [html.light_&]:text-[#ffffff]">
                  Read more <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="relative order-1 aspect-[16/10] overflow-hidden rounded-[16px] border border-white/[0.07] bg-[#050505] lg:order-2">
                <ArticleCover
                  article={featured}
                  priority
                  sizes="(max-width: 1024px) 100vw, 640px"
                  className="transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                />
              </div>
            </Link>
          </FadeUp>

          {/* ── Recent posts (filter + search + cards + list) ── */}
          <div className="py-14 sm:py-16">
            <BlogExplorer articles={rest} categories={BLOG_CATEGORIES} />
          </div>

          {/* ── Updates ── */}
          <FadeUp className="border-t border-white/[0.07] py-14 sm:py-16">
            <div className="flex items-end justify-between">
              <h2 className="text-[20px] font-semibold tracking-[-0.03em] sm:text-[22px]"><span className="text-white">Product</span> <span className="text-[#77777d] [html.light_&]:text-[#a1a1aa]">updates</span></h2>
              <span className="text-[12.5px] text-zinc-500">What&apos;s new in Applivo</span>
            </div>
            <div className="mt-7 grid overflow-hidden rounded-[14px] border border-white/[0.07] sm:grid-cols-2 lg:grid-cols-3">
              {BLOG_UPDATES.map((u) => (
                <div
                  key={u.title}
                  className="border-b border-white/[0.07] px-5 py-4 sm:[&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r lg:[&:nth-last-child(-n+3)]:border-b-0"
                >
                  <div className="text-[13.5px] text-white">{u.title}</div>
                  <div className="mt-0.5 text-[12px] text-zinc-500">{u.date}</div>
                </div>
              ))}
            </div>
          </FadeUp>
        </div>

        <div className="border-t border-white/[0.07]">
          <BlogCta />
        </div>
      </main>

      <Footer />
    </div>
  );
}

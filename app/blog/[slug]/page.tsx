import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";
import { BLOG_ARTICLES, BLOG_AUTHOR } from "@/lib/blog-data";
import { FadeUp, ReadingProgress, RevealText } from "@/components/blog/BlogMotion";
import { CategoryTag, PostCard } from "@/components/blog/PostCard";
import { BlogCta } from "@/components/blog/BlogCta";
import { ArticleCover } from "@/components/blog/ArticleCover";
import { FIGURE_THEME, IeeeArchitectureFigure } from "@/components/blog/IeeeArchitectureFigure";
import { JsonLd } from "@/components/seo/JsonLd";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://applivo.in").replace(/\/$/, "");

export function generateStaticParams() {
  return BLOG_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = BLOG_ARTICLES.find((a) => a.slug === slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: `/blog/${article.slug}` },
    openGraph: { title: article.title, description: article.description, images: [article.coverImage], type: "article" },
  };
}

const anchor = (s: string) =>
  s
    .toLowerCase()
    .replace(/^\d+\.\s*/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = BLOG_ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  const related = [
    ...BLOG_ARTICLES.filter((a) => a.slug !== article.slug && a.category === article.category),
    ...BLOG_ARTICLES.filter((a) => a.slug !== article.slug && a.category !== article.category),
  ].slice(0, 3);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
          { "@type": "ListItem", position: 3, name: article.title, item: `${SITE_URL}/blog/${article.slug}` },
        ],
      },
      {
        "@type": "BlogPosting",
        headline: article.title,
        description: article.description,
        datePublished: article.date,
        author: { "@type": "Person", name: article.author, jobTitle: BLOG_AUTHOR.role, image: `${SITE_URL}${BLOG_AUTHOR.photo}` },
        publisher: { "@type": "Organization", name: "Applivo", url: SITE_URL },
        image: `${SITE_URL}${article.coverImage}`,
        mainEntityOfPage: `${SITE_URL}/blog/${article.slug}`,
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--sx-bg-0a0a0a)] text-white selection:bg-white/20">
      <JsonLd data={schema} />
      <ReadingProgress />
      <NavBar />

      <main className="flex-1 px-4 sm:px-6 md:px-8">
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-[minmax(0,1fr)] pt-[120px] sm:pt-[140px] xl:grid-cols-[1fr_minmax(0,720px)_1fr] xl:gap-12">
          <div className="hidden xl:block" />

          <article className="mx-auto w-full max-w-[720px]">
            <Link href="/blog" className="inline-flex items-center gap-1 text-[13px] text-zinc-400 transition-colors hover:text-white">
              <ChevronLeft className="h-3.5 w-3.5" />
              Blog posts
            </Link>

            <div className="mt-7 flex items-center gap-2.5 text-[12.5px] text-zinc-500">
              <CategoryTag>{article.category}</CategoryTag>
              <span>{article.publishedAt}</span>
              <span>·</span>
              <span>{article.readingTime}</span>
            </div>

            <h1 className="mt-4 text-[24px] font-semibold leading-[1.2] tracking-[-0.035em] sm:text-[28px] lg:text-[32px]">
              <RevealText text={article.title} className="text-white" />
            </h1>

            <FadeUp delay={0.3}>
              <p className="mt-4 text-[14px] leading-[1.65] text-zinc-400">{article.summary}</p>
              <div className="mt-7 flex items-center gap-3 border-t border-white/[0.07] pt-6">
                <Image src={BLOG_AUTHOR.photo} alt="" width={80} height={80} className="h-9 w-9 rounded-full border border-white/[0.09] object-cover" />
                <div>
                  <div className="text-[13px] text-white">{article.author}</div>
                  <div className="text-[12px] text-zinc-500">{BLOG_AUTHOR.role}</div>
                </div>
              </div>
            </FadeUp>

            <FadeUp delay={0.4} className="relative mt-9 aspect-[16/10] overflow-hidden rounded-[16px] border border-white/[0.07] bg-[#050505]">
              <ArticleCover article={article} priority sizes="(max-width: 768px) 100vw, 720px" />
            </FadeUp>

            <div className="mt-11 space-y-10">
              {article.content.map((sec, sIdx) => {
                const figNumber =
                  article.content.slice(0, sIdx + 1).filter((s) => Boolean(s.figure)).length;
                return (
                  <section key={sec.heading} id={anchor(sec.heading)} className="scroll-mt-28">
                    <h2 className="text-[17px] font-medium tracking-[-0.02em] text-white sm:text-[18px]">
                      {sec.heading.replace(/^\d+\.\s*/, "")}
                    </h2>
                    {sec.body.map((p, i) => (
                      <p key={i} className="mt-3.5 text-[14px] leading-[1.75] text-zinc-400">
                        {p}
                      </p>
                    ))}
                    {sec.figure && (
                      <IeeeArchitectureFigure
                        kind={sec.figure.kind}
                        figureNumber={figNumber}
                        caption={sec.figure.caption}
                      />
                    )}
                    {sec.table && (
                      <div className={`${FIGURE_THEME} my-7 overflow-hidden rounded-[12px] border border-[var(--fig-line)] bg-[var(--fig-bg)]`}>
                        {sec.table.caption && (
                          <div className="border-b border-[var(--fig-line)] px-4 py-3 text-[12.5px] text-[var(--fig-sub)] sm:px-5">
                            {sec.table.caption.replace(" — ", ". ")}
                          </div>
                        )}
                        <div className="overflow-x-auto">
                        <table className="w-full min-w-[560px] border-collapse text-left text-[13px]">
                          <thead>
                            <tr className="border-b border-[var(--fig-line)] bg-[var(--fig-zone)]">
                              {sec.table.head.map((col) => (
                                <th key={col} className="px-4 py-2.5 text-[12.5px] font-medium text-[var(--fig-text)] sm:px-5">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {sec.table.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="border-b border-[var(--fig-line)] last:border-b-0">
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className={`px-4 py-3 align-top leading-relaxed sm:px-5 ${cIdx === 0 ? "font-medium text-[var(--fig-text)]" : "text-[var(--fig-sub)]"}`}>
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        </div>
                      </div>
                    )}
                    {sec.list && (
                      <ul className="mt-4 space-y-2.5">
                        {sec.list.map((item, i) => {
                          const [lead, ...restParts] = item.split(": ");
                          const hasLead = restParts.length > 0 && lead.length < 40;
                          return (
                            <li key={i} className="flex gap-3 text-[14px] leading-[1.7] text-zinc-400">
                              <span className="mt-[10px] h-[5px] w-[5px] shrink-0 rounded-full bg-zinc-500" />
                              <span>
                                {hasLead ? (
                                  <>
                                    <span className="text-white">{lead}:</span> {restParts.join(": ")}
                                  </>
                                ) : (
                                  item
                                )}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    {sec.callout && (
                      <blockquote className="mt-6 border-l-2 border-white/30 pl-5 text-[15px] leading-[1.6] text-white [html.light_&]:border-[#0f0f11]/40">
                        {sec.callout}
                      </blockquote>
                    )}
                  </section>
                );
              })}
            </div>

            <div className="mt-14 flex flex-col gap-3 border-t border-white/[0.07] pt-7 text-[13px] sm:flex-row sm:items-center sm:justify-between">
              <Link href="/blog" className="inline-flex items-center gap-1 text-zinc-400 transition-colors hover:text-white">
                <ChevronLeft className="h-3.5 w-3.5" /> All articles
              </Link>
              <Link href={article.cta?.href ?? "/register"} className="text-zinc-400 transition-colors hover:text-white">
                {article.cta ? `${article.cta.label} →` : "Try Applivo free →"}
              </Link>
            </div>
          </article>

          {/* On this page */}
          <aside className="hidden xl:block">
            <nav className="sticky top-28 mt-[190px]" aria-label="On this page">
              <div className="text-[12px] text-zinc-500">On this page</div>
              <ul className="mt-3 space-y-2 border-l border-white/[0.08]">
                {article.content.map((sec) => (
                  <li key={sec.heading}>
                    <a
                      href={`#${anchor(sec.heading)}`}
                      className="-ml-px block border-l border-transparent pl-3 text-[12.5px] leading-[1.45] text-zinc-500 transition-colors hover:border-white/60 hover:text-white"
                    >
                      {sec.heading.replace(/^\d+\.\s*/, "")}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>

        {/* Related */}
        <section className="mx-auto mt-24 w-full max-w-[1200px] border-t border-white/[0.07] pt-14">
          <FadeUp>
            <h2 className="text-[20px] font-semibold tracking-[-0.03em] sm:text-[22px]"><span className="text-white">Related</span> <span className="text-[#77777d] [html.light_&]:text-[#a1a1aa]">articles</span></h2>
          </FadeUp>
          <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((a, i) => (
              <FadeUp key={a.slug} delay={i * 0.08}>
                <PostCard article={a} />
              </FadeUp>
            ))}
          </div>
        </section>
      </main>

      <div className="mt-10 border-t border-white/[0.07]">
        <BlogCta contextualLink={article.cta} />
      </div>
      <Footer />
    </div>
  );
}

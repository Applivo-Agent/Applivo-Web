import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articles, getArticle, getGroup } from "@/lib/docs/registry";
import { DocsArticleView } from "@/components/docs/docs-article";
import { JsonLd } from "@/components/seo/JsonLd";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://applivo.in").replace(/\/$/, "");

type Params = Promise<{ slug: string[] }>;

export function generateStaticParams() {
  return articles.filter((a) => !a.ownPage).map((a) => ({ slug: [a.slug] }));
}

const resolve = (slug: string[]) => (slug.length === 1 ? getArticle(slug[0]) : undefined);

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const a = resolve((await params).slug);
  return a
    ? {
        title: a.title,
        description: a.description,
        alternates: { canonical: `/docs/${a.slug}` },
      }
    : { title: "Page not found" };
}

export default async function DocsArticlePage({ params }: { params: Params }) {
  const article = resolve((await params).slug);
  if (!article) notFound();

  const groupTitle = getGroup(article.group)?.title ?? "Documentation";
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Docs", item: `${SITE_URL}/docs` },
          { "@type": "ListItem", position: 3, name: groupTitle, item: `${SITE_URL}/docs` },
          { "@type": "ListItem", position: 4, name: article.title, item: `${SITE_URL}/docs/${article.slug}` },
        ],
      },
      {
        "@type": "TechArticle",
        headline: article.title,
        description: article.description,
        url: `${SITE_URL}/docs/${article.slug}`,
        publisher: { "@type": "Organization", name: "Applivo", url: SITE_URL },
      },
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <DocsArticleView article={article} />
    </>
  );
}

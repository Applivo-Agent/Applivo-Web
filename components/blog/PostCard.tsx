import Link from "next/link";
import type { BlogArticle } from "@/lib/blog-data";
import { ArticleCover } from "./ArticleCover";

export function CategoryTag({ children }: { children: string }) {
  return (
    <span className="inline-flex h-[22px] items-center rounded-[5px] bg-white/[0.06] px-2 text-[11px] font-medium text-zinc-400 [html.light_&]:bg-[#f0f0f1]">
      {children}
    </span>
  );
}

/** Modal-style card: big generative cover, title, two-line description, category tag. */
export function PostCard({ article, priority = false }: { article: BlogArticle; priority?: boolean }) {
  return (
    <Link
      href={`/blog/${article.slug}`}
      className="group flex h-full flex-col rounded-[14px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-white/[0.07] bg-[#050505]">
        <ArticleCover
          article={article}
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
          className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex flex-1 flex-col px-1 pt-4">
        <h3 className="text-[14px] font-medium leading-[1.45] text-white transition-colors">
          {article.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-[1.6] text-zinc-500">{article.description}</p>
        <div className="mt-auto flex items-center gap-2 pt-4 text-[12px] text-zinc-500">
          <CategoryTag>{article.category}</CategoryTag>
          <span>{article.publishedAt}</span>
        </div>
      </div>
    </Link>
  );
}

/** Framer-style list row: category · date, title, author · read time on the right. */
export function PostRow({ article }: { article: BlogArticle }) {
  return (
    <Link
      href={`/blog/${article.slug}`}
      className="group flex flex-col gap-1 border-b border-white/[0.07] px-5 py-4 transition-colors last:border-b-0 hover:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between sm:gap-6"
    >
      <div className="min-w-0">
        <div className="text-[11.5px] text-zinc-500">
          <span className="text-zinc-400">{article.category}</span>
          <span className="mx-1.5">·</span>
          {article.publishedAt}
        </div>
        <div className="mt-1 truncate text-[13.5px] text-white">{article.title}</div>
      </div>
      <div className="shrink-0 text-[11.5px] text-zinc-500">
        {article.author} · {article.readingTime.replace(" read", "")}
      </div>
    </Link>
  );
}

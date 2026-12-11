"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { BlogArticle } from "@/lib/blog-data";
import { PostCard, PostRow } from "./PostCard";

/** Category pills + search. First three matches show as cards, the rest as list rows. */
export function BlogExplorer({ articles, categories }: { articles: BlogArticle[]; categories: readonly string[] }) {
  const [cat, setCat] = useState<string>("All");
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return articles.filter(
      (a) =>
        (cat === "All" || a.category === cat) &&
        (!needle || `${a.title} ${a.description} ${a.category}`.toLowerCase().includes(needle)),
    );
  }, [articles, cat, q]);

  const cards = results.slice(0, 3);
  const rows = results.slice(3);

  return (
    <section id="posts" className="scroll-mt-24">
      <div className="flex flex-col gap-4 border-b border-white/[0.07] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-[20px] font-semibold tracking-[-0.03em] sm:text-[22px]"><span className="text-white">Recent</span> <span className="text-[#77777d] [html.light_&]:text-[#a1a1aa]">posts</span></h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none]">
            {["All", ...categories].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                aria-pressed={cat === c}
                className={`relative h-8 shrink-0 rounded-full px-3.5 text-[12.5px] transition-colors ${
                  cat === c ? "text-white" : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {cat === c && (
                  <motion.span
                    layoutId="blog-cat-pill"
                    className="absolute inset-0 rounded-full border border-white/[0.09] bg-white/[0.06] [html.light_&]:bg-[#f0f0f1]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{c}</span>
              </button>
            ))}
          </div>
          <label className="flex h-9 items-center gap-2 rounded-[10px] border border-white/[0.08] bg-white/[0.02] px-3 sm:w-[220px]">
            <Search className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search articles"
              className="w-full bg-transparent text-[12.5px] text-white placeholder:text-zinc-500 focus:outline-none"
            />
          </label>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${cat}|${q}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.25 }}
        >
          {results.length === 0 ? (
            <p className="py-16 text-center text-[13px] text-zinc-500">No articles match “{q}”.</p>
          ) : (
            <>
              <div className="grid gap-x-5 gap-y-10 pt-8 sm:grid-cols-2 lg:grid-cols-3">
                {cards.map((a) => (
                  <PostCard key={a.slug} article={a} />
                ))}
              </div>
              {rows.length > 0 && (
                <div className="mt-12 overflow-hidden rounded-[14px] border border-white/[0.07]">
                  {rows.map((a) => (
                    <PostRow key={a.slug} article={a} />
                  ))}
                </div>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

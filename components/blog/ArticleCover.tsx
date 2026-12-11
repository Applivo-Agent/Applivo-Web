import type { BlogArticle } from "@/lib/blog-data";
import { CoverArt } from "./CoverArt";
import { CoverMedia } from "./CoverMedia";

/** Picks the post's cover: a related illustration when it has one, otherwise the generative video loop. */
export function ArticleCover({
  article,
  sizes,
  priority = false,
  className = "",
}: {
  article: BlogArticle;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (article.art) {
    return (
      <div className={`absolute inset-0 ${className}`}>
        <CoverArt kind={article.art} label={article.altText} uid={article.slug} />
      </div>
    );
  }
  return (
    <CoverMedia
      image={article.coverImage}
      video={article.coverVideo}
      alt={article.altText}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}

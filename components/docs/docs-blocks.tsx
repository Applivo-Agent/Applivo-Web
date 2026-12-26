import { Block, slugify, Heading } from "@/lib/docs/types";
import { DocsFigure, DocsVideoPlaceholder, DocsDiagramPlaceholder, KNOWN_DOC_IMAGES } from "./docs-media";
import { DocsCodeBlock } from "./docs-code";
import { DocsIntroVideo } from "./docs-intro-video";
import Link from "next/link";
import { getArticle } from "@/lib/docs/registry";

/** Text from lib/docs/content with **bold**, `code` and [links](/docs/..). Everything else is printed as it is. */
const MARKS = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((?:\/|https:\/\/)[^)\s]*\))/;

export function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(MARKS).map((part, i) => {
        if (i % 2 === 0) return part;
        if (part.startsWith("**")) return <strong key={i} className="font-semibold text-[var(--docs-text)]">{part.slice(2, -2)}</strong>;
        if (part.startsWith("`"))
          return (
            <code key={i} className="rounded-[5px] border border-[var(--docs-border)] bg-[var(--docs-card)] px-1 py-px font-mono text-[0.88em] text-[var(--docs-text)] [overflow-wrap:anywhere]">
              {part.slice(1, -1)}
            </code>
          );
        const [, label, href] = part.match(/^\[([^\]]+)\]\(([^)]*)\)$/) as RegExpMatchArray;
        const style = "font-medium text-[var(--docs-text)] underline decoration-[var(--docs-border)] underline-offset-[3px] transition-colors hover:decoration-current";
        return href.startsWith("/") ? (
          <Link key={i} href={href} className={style}>{label}</Link>
        ) : (
          <a key={i} href={href} target="_blank" rel="noopener noreferrer" className={style}>{label}</a>
        );
      })}
    </>
  );
}

export function DocsBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case "h2":
            return (
              <h2 key={i} id={b.id ?? slugify(b.text)} className="docs-h2">
                {b.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} id={b.id ?? slugify(b.text)} className="docs-h3">
                {b.text}
              </h3>
            );
          case "p":
            return (
              <p key={i} className="docs-p">
                <Inline text={b.text} />
              </p>
            );
          case "ul":
            return (
              <ul key={i} className="docs-list list-disc">
                {b.items.map((t, j) => (
                  <li key={j}><Inline text={t} /></li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="docs-list list-decimal">
                {b.items.map((t, j) => (
                  <li key={j}><Inline text={t} /></li>
                ))}
              </ol>
            );
          case "code":
            return <DocsCodeBlock key={i} code={b.code} lang={b.lang} label={b.label} />;
          case "img":
            return (
              <DocsFigure
                key={i}
                label={b.label}
                file={b.file}
                ratio={b.ratio}
                alt={b.alt}
                src={b.src}
                caption={b.caption}
              />
            );
          case "diagram": {
            const isAvailable = Boolean(b.file && (KNOWN_DOC_IMAGES.has(b.file) || b.file.startsWith("/")));
            if (isAvailable) {
              return (
                <DocsFigure
                  key={i}
                  label={b.label}
                  file={b.file}
                  ratio={b.ratio}
                  alt={b.label}
                  caption={b.caption}
                />
              );
            }
            return (
              <DocsDiagramPlaceholder
                key={i}
                label={b.label}
                file={b.file}
                ratio={b.ratio}
                caption={b.caption}
              />
            );
          }
          case "logo":
            return <DocsIntroVideo key={i} white={b.white} />;
          case "video":
            return (
              <DocsVideoPlaceholder
                key={i}
                label={b.label}
                file={b.file}
                duration={b.duration}
                caption={b.caption}
                poster={b.poster}
                autoplay={b.autoplay}
              />
            );
          case "table":
            return (
              <div key={i} className="my-6 overflow-x-auto rounded-xl border border-[var(--docs-border)]">
                <table className="w-full min-w-[420px] border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="bg-[var(--docs-card)]">
                      {b.head.map((h, j) => (
                        <th
                          key={j}
                          scope="col"
                          className="border-b border-[var(--docs-border)] px-4 py-3 font-medium text-[var(--docs-text)]"
                        >
                          <Inline text={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j} className="border-b border-[var(--docs-border)] last:border-0 hover:bg-[var(--docs-card-hover)]">
                        {r.map((c, k) => (
                          <td
                            key={k}
                            className={
                              k === 0
                                ? "px-4 py-3 align-top font-medium text-[var(--docs-text)]"
                                : "px-4 py-3 align-top text-[var(--docs-secondary)]"
                            }
                          >
                            <Inline text={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </>
  );
}

export function RelatedList({ slugs }: { slugs: string[] }) {
  const items = slugs.map(getArticle).filter(Boolean);
  if (!items.length) return null;

  return (
    <section aria-labelledby="related" className="mt-12 border-t border-[var(--docs-border)] pt-8">
      <h2 id="related" className="text-[18px] font-medium tracking-tight text-[var(--docs-text)]">
        Related articles
      </h2>
      <ul className="mt-4 grid gap-3.5 sm:grid-cols-2">
        {items.map((a) => (
          <li key={a!.slug}>
            <Link
              href={`/docs/${a!.slug}`}
              className="block rounded-xl border border-[var(--docs-border)] bg-[var(--docs-card)] p-5 transition-colors hover:border-[var(--sx-bd-383838)] hover:bg-[var(--docs-card-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/40"
            >
              <span className="block text-[15px] font-medium text-[var(--docs-text)]">{a!.title}</span>
              <span className="mt-1.5 block text-[13.5px] leading-relaxed text-[var(--docs-secondary)] line-clamp-2">
                {a!.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export type { Heading };

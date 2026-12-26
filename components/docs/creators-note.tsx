import Image from "next/image";
import Link from "next/link";
import { siGithub, siX } from "simple-icons";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SOCIALS } from "@/components/SocialLinks";
import { BLOG_AUTHOR } from "@/lib/blog-data";
import { creatorsNote, FOLLOW_HEADING, minutesToRead, sectionId, STORY, type Part } from "@/lib/docs/content/creators-note";
import { headingsOf } from "@/lib/docs/types";
import { DocsToc } from "./docs-toc";

/** Sudharsan's own profiles, not the company's (those are in components/SocialLinks.tsx). */
export const CREATOR_PROFILES = [
  { name: "LinkedIn", href: "https://www.linkedin.com/in/sudharsan-s-528a8a2a0/", path: SOCIALS.find((s) => s.name === "LinkedIn")!.path },
  { name: "X", href: "https://x.com/sudharsan_sel", path: siX.path },
  { name: "GitHub", href: "https://github.com/Sudharsanselvaraj", path: siGithub.path },
];

const BODY = "text-[16px] leading-[1.8] text-[var(--docs-body)]";

function PartView({ part }: { part: Part }) {
  if ("p" in part) return <p className={BODY}>{part.p}</p>;
  if ("quote" in part)
    return (
      <blockquote className="!my-9 border-l-2 border-[var(--docs-text)] pl-6 text-[19px] font-medium leading-[1.5] tracking-[-0.015em] text-[var(--docs-text)] sm:text-[21px]">
        {part.quote}
      </blockquote>
    );
  if ("steps" in part)
    return (
      <ol className="!my-7 border-t border-[var(--docs-border)]">
        {part.steps.map((step, i) => (
          <li key={step} className="flex gap-5 border-b border-[var(--docs-border)] py-3 text-[15px] leading-[1.6] text-[var(--docs-body)]">
            <span aria-hidden className="w-4 shrink-0 tabular-nums text-[var(--docs-secondary)]">{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    );
  return (
    <div className="!mt-8 space-y-7">
      {part.lessons.map((l) => (
        <div key={l.lead}>
          <h3 className="text-[16px] font-semibold leading-[1.5] tracking-[-0.01em] text-[var(--docs-text)]">{l.lead}</h3>
          <p className={`mt-1 ${BODY}`}>{l.text}</p>
        </div>
      ))}
    </div>
  );
}

/** A personal letter inside the docs frame: larger text and more room than a guide, no cards, no animation. */
export function CreatorsNoteView() {
  const headings = [...headingsOf(creatorsNote), { id: sectionId(FOLLOW_HEADING), text: FOLLOW_HEADING, level: 2 as const }];

  return (
    <div className="mx-auto flex w-full max-w-[1024px] justify-between gap-12 px-6 py-12 sm:px-10 md:py-20">
      <article className="min-w-0 max-w-[624px] flex-1">
        <header>
          <p className="text-[13px] text-[var(--docs-secondary)]">Creator&apos;s Note</p>
          <h1 className="mt-4 text-[34px] font-semibold leading-[1.1] tracking-[-0.04em] text-[var(--docs-text)] sm:text-[44px]">{creatorsNote.title}</h1>
          <p className="mt-5 text-[17px] leading-[1.6] text-[var(--docs-secondary)] sm:text-[19px]">{creatorsNote.description}</p>
          <div className="mt-9 flex items-center gap-3 border-t border-[var(--docs-border)] pt-6">
            <Image src={BLOG_AUTHOR.photo} alt="" width={80} height={80} className="h-10 w-10 rounded-full border border-[var(--docs-border)] object-cover" />
            <div className="text-[13.5px] leading-[1.45]">
              <p className="font-medium text-[var(--docs-text)]">Sudharsan S</p>
              <p className="text-[var(--docs-secondary)]">Creator of Applivo · {minutesToRead} min read</p>
            </div>
          </div>
        </header>

        {STORY.map((s, i) => (
          <section key={s.heading} aria-labelledby={sectionId(s.heading)} className={i === 0 ? "mt-14" : "mt-16 border-t border-[var(--docs-border)] pt-14"}>
            <h2 id={sectionId(s.heading)} className="scroll-mt-24 text-[23px] font-semibold leading-[1.25] tracking-[-0.025em] text-[var(--docs-text)] sm:text-[26px]">
              {s.heading}
            </h2>
            <div className="mt-5 space-y-5">
              {s.parts.map((part, j) => <PartView key={j} part={part} />)}
            </div>
            {i === STORY.length - 1 && <p className="mt-8 text-[17px] font-medium tracking-[-0.01em] text-[var(--docs-text)]">Sudharsan</p>}
          </section>
        ))}

        <section aria-labelledby={sectionId(FOLLOW_HEADING)} className="mt-16 border-t border-[var(--docs-border)] pt-14">
          <h2 id={sectionId(FOLLOW_HEADING)} className="scroll-mt-24 text-[23px] font-semibold leading-[1.25] tracking-[-0.025em] text-[var(--docs-text)] sm:text-[26px]">
            {FOLLOW_HEADING}
          </h2>
          <ul className="-ml-2.5 mt-4 flex gap-1.5">
            {CREATOR_PROFILES.map((s) => (
              <li key={s.name}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer me"
                  aria-label={`Sudharsan on ${s.name} (opens in a new tab)`}
                  title={s.name}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--docs-secondary)] transition-colors hover:text-[var(--docs-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--docs-secondary)]"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d={s.path} /></svg>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <nav aria-label="More to read" className="mt-14 flex flex-wrap items-center justify-between gap-4 text-[14px] text-[var(--docs-secondary)]">
          <Link href="/docs" className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--docs-text)]"><ArrowLeft className="h-3.5 w-3.5" aria-hidden /> All docs</Link>
          <Link href="/docs/what-is-applivo" className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--docs-text)]">What Applivo does <ArrowRight className="h-3.5 w-3.5" aria-hidden /></Link>
        </nav>
      </article>

      <div className="hidden xl:block">
        <DocsToc headings={headings} />
      </div>
    </div>
  );
}

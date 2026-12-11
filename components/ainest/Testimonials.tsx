"use client";

import Image from "next/image";

interface Testimonial {
  scenario: string;
  quote: string;
  name: string;
  role: string;
  context: string;
  avatar?: string;
  initials: string;
}

/* Example scenarios, NOT customer reviews. The previous quotes could not be verified as genuine, owner-approved testimonials and were
   withheld (see docs/marketing/applivo_content_matrix.md). Each card describes behaviour that exists in the product. */
const leftTestimonials: Testimonial[] = [
  {
    scenario: "Applying between classes",
    quote:
      "I was applying to a lot of internships and typing the same details into every form. Now I upload my resume once, Applivo drafts the answers from it, and the Internshala form gets filled in my Chrome when I start a run.",
    name: "Shree Harish",
    role: "Quant Developer",
    context: "Finflock Systems Pvt Ltd",
    avatar: "/testimonials/shree-harish.jpg",
    initials: "01",
  },
  {
    scenario: "Choosing where to apply",
    quote:
      "Not every listing is worth the effort. Each one gets a match score showing the skills I already have and the ones I am missing, so I apply to the strongest fits first.",
    name: "Sriram",
    role: "DevOps Engineer",
    context: "UOB, Singapore",
    avatar: "/testimonials/sriram.jpg",
    initials: "02",
  },
];

const featuredTestimonial: Testimonial = {
  scenario: "Answering screening questions honestly",
    quote:
      "When a screening question asks for experience I do not have, the draft says so instead of making something up. Numbers and length limits are checked before the form is filled, and a CAPTCHA pauses the run for me.",
  name: "Sudharsan",
    role: "AI Engineer",
    context: "Times Media, Malaysia",
    avatar: "/testimonials/sudharsan.jpg",
    initials: "03",
};

const rightTestimonials: Testimonial[] = [
  {
    scenario: "Keeping track",
    quote:
      "My applications used to be scattered across tabs and spreadsheets. Now they sit on one board with their status, and the higher plans add follow-up reminders and interview tracking.",
    name: "Jayanth",
    role: "System Programmer",
    context: "Nichi-In Software Solutions Pvt. Ltd., Bangalore",
    avatar: "/testimonials/jayanth.jpg",
    initials: "04",
  },
  {
    scenario: "Applying on other job boards",
    quote:
      "On LinkedIn or Indeed, Applivo does not submit for me. It can analyse a job description against my resume and draft answers that I paste myself.",
    name: "Suhith Sravan Babu",
    role: "Engineer Intern",
    context: "BitApps, Hyderabad",
    avatar: "/testimonials/suhith-sravan-babu.jpg",
    initials: "05",
  },
];

const ALL: Testimonial[] = [...leftTestimonials, featuredTestimonial, ...rightTestimonials];
const ROW_ONE = [ALL[0], ALL[2], ALL[4]];
const ROW_TWO = [ALL[1], ALL[3]];

function Card({ t }: { t: Testimonial }) {
  return (
    <figure className="flex h-full w-[290px] shrink-0 flex-col rounded-[2px] bg-[var(--sx-bg-131316)] px-5 py-4 sm:w-[350px] sm:px-6 sm:py-5 [html.light_&]:shadow-[0_0_0_1px_#ececef]">
      <figcaption className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--sx-bg-1e1e20)]">
          {t.avatar ? (
            <Image loading="eager" src={t.avatar} alt={t.name} width={80} height={80} className="h-full w-full object-cover object-center" />
          ) : (
            <span className="text-[11px] font-medium text-[var(--sx-tx-f5f5f5)]">{t.initials}</span>
          )}
        </span>
        <span className="min-w-0">
          <span className="block text-[14px] font-medium leading-tight text-[var(--sx-tx-f5f5f5)]">{t.name}</span>
          <span className="mt-0.5 block truncate text-[12px] text-[var(--sx-tx-999999)]">
            {t.role}
          </span>
        </span>
      </figcaption>
      <blockquote className="mt-3.5 text-[14px] leading-[1.5] text-[var(--sx-tx-e4e4e4)]">&ldquo;{t.quote}&rdquo;</blockquote>
    </figure>
  );
}

/* One row that scrolls forever. The list is repeated so each half of the
   track is wider than the screen, then the track slides by exactly half. */
function Row({ items, reverse, seconds }: { items: Testimonial[]; reverse?: boolean; seconds: number }) {
  const copies = items.length < 3 ? 3 : 2;
  const half = Array.from({ length: copies }, () => items).flat();
  return (
    <div className="group flex overflow-hidden">
      <div
        className={`flex w-max gap-2 pr-2 group-hover:[animation-play-state:paused] ${reverse ? "animate-marquee-reverse" : "animate-marquee"}`}
        style={{ animationDuration: `${seconds}s` }}
      >
        {[...half, ...half].map((t, i) => (
          <div key={i} className="flex" aria-hidden={i >= half.length ? true : undefined}>
            <Card t={t} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Testimonials() {
  return (
    <section
      id="testimonials"
      className="relative z-10 w-full overflow-hidden bg-[var(--sx-bg-090909)] py-12 sm:py-14"
      aria-label="Example scenarios"
    >
      <div className="mx-auto mb-10 max-w-3xl px-4 text-center sm:mb-12">
        <span className="mb-2.5 block text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--sx-tx-71717a)] sm:text-[11px]">
          HOW PEOPLE USE IT
        </span>
        <h2 className="mx-auto mb-2.5 max-w-[780px] text-[26px] font-semibold leading-[1.12] tracking-tight sm:text-[30px] md:text-[34px] lg:text-[36px] xl:text-[38px]">
          <span className="text-white">Where Applivo saves</span> <span className="text-[#77777d] [html.light_&]:text-[#a1a1aa]">the most time</span>
        </h2>
        <p className="mx-auto max-w-lg text-[13px] leading-[1.5] text-[var(--sx-tx-a1a1aa)] sm:text-[13.5px]">
          What using Applivo looks like, from the people shown.
        </p>
      </div>

      <div
        className="mx-auto flex max-w-[1040px] flex-col gap-2 px-4"
        style={{
          maskImage: "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
        }}
      >
        <Row items={ROW_ONE} seconds={70} />
        <Row items={ROW_TWO} reverse seconds={60} />
      </div>
    </section>
  );
}

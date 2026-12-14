"use client";
import Image from "next/image";
import { ArrowDown, Play } from "lucide-react";
import { FadeUp, RevealText } from "@/components/blog/BlogMotion";
import { FEATURED_FILM, GALLERY_ITEMS, type GalleryItem } from "@/lib/gallery-data";
import { usePreview } from "./use-preview";

/** Both the pictures and the hairlines behind them sit on this grid. Phones drop the first column. */
const COLUMNS = "grid grid-cols-[0.82fr_1.2fr_0.82fr] gap-x-3 sm:gap-x-5 lg:grid-cols-[1fr_1fr_1.35fr_0.65fr] lg:gap-x-7";

const STEPS = [
  { id: "application-loop", label: "Poster", height: "lg:h-[240px]", crop: "object-[50%_47%]", className: "hidden lg:block" },
  { id: "still-applying-to-jobs", label: "On LinkedIn", height: "h-[190px] sm:h-[330px] lg:h-[345px]", crop: "object-[50%_88%]", className: "" },
  { id: "launch-reel", label: "Launch film", height: "h-[300px] sm:h-[480px] lg:h-[510px]", crop: "object-top", className: "" },
  { id: "still-applying-to-internships", label: "On LinkedIn", height: "h-[150px] sm:h-[270px] lg:h-[285px]", crop: "object-[50%_86%]", className: "" },
].map((s) => ({ ...s, item: GALLERY_ITEMS.find((i) => i.id === s.id) as GalleryItem }));

/** The film starts a few seconds in, so it never mirrors the wide one further down the page. */
function Step({ step, index, paused, onOpen }: { step: (typeof STEPS)[number]; index: number; paused: boolean; onOpen: () => void }) {
  const { item } = step;
  const { box, video, playing, videoProps } = usePreview<HTMLButtonElement>({ always: true, paused });
  return (
    <div className={`gallery-rise ${step.className}`} style={{ animationDelay: `${250 + index * 110}ms` }}>
      <p aria-hidden className="mb-2 truncate text-[12px] text-zinc-400 sm:text-[12.5px]">{step.label}</p>
      <button
        ref={box}
        type="button"
        onClick={onOpen}
        aria-label={item.kind === "poster" ? `View poster: ${item.title}` : `Play ${item.title}, ${item.duration}`}
        className={`group pointer-events-auto relative block w-full cursor-pointer overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#161618] outline-none focus-visible:ring-2 focus-visible:ring-white/60 [html.light_&]:bg-[#e4e4e7] sm:rounded-[18px] ${step.height}`}
      >
        <Image src={item.image} alt={item.alt} fill priority sizes="(max-width: 1023px) 42vw, 360px" className={`object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] ${step.crop}`} />
        {item.kind === "film" && (
          <video ref={video} src={item.preview} {...videoProps} onLoadedMetadata={(e) => { e.currentTarget.currentTime = 8; }} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${step.crop} ${playing ? "opacity-100" : "opacity-0"}`} />
        )}
      </button>
    </div>
  );
}

export function GalleryHero({ paused, onOpen }: { paused: boolean; onOpen: (id: string) => void }) {
  return (
    <header className="relative pt-[104px] sm:pt-[132px]">
      <div aria-hidden className={`pointer-events-none absolute inset-0 hidden lg:grid ${COLUMNS.replace("grid ", "")}`}>
        {STEPS.map((s, i) => (
          <span key={s.id} className={`border-l border-white/[0.06] ${i === STEPS.length - 1 ? "border-r" : ""}`} />
        ))}
      </div>

      <div className="relative lg:grid lg:grid-cols-[1fr_1fr_1.35fr_0.65fr] lg:gap-x-7">
        <div className="lg:col-span-2">
          <h1 className="text-[40px] font-semibold leading-[1.04] tracking-[-0.05em] sm:text-[52px] lg:text-[56px]">
            <RevealText text="Watch us" className="block text-white" />
            <RevealText text="end the loop." className="block text-white" delay={0.16} />
          </h1>
          <FadeUp delay={0.3} className="mt-6 flex items-center gap-5 sm:mt-7">
            <button type="button" onClick={() => onOpen(FEATURED_FILM.id)} className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#ffffff] px-5 text-[13.5px] font-medium text-[#0a0a0a] transition-opacity hover:opacity-85 [html.light_&]:bg-[#0f0f11] [html.light_&]:text-[#ffffff]">
              <Play className="h-3.5 w-3.5 fill-current" /> Watch the film
            </button>
            <a href="#collection" className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-zinc-400 transition-colors hover:text-white">
              See everything <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </FadeUp>
        </div>
        <FadeUp delay={0.22} className="mt-6 max-w-[330px] lg:mt-2">
          <p className="text-[14.5px] leading-[1.55] text-zinc-400">
            <span className="text-white">Films, posters and clips</span> about the same form, filled in again and again, and the day it stopped.
          </p>
        </FadeUp>
      </div>

      <div className={`pointer-events-none relative mt-10 items-end lg:-mt-[92px] ${COLUMNS}`}>
        {STEPS.map((s, i) => (
          <Step key={s.id} step={s} index={i} paused={paused} onOpen={() => onOpen(s.item.id)} />
        ))}
      </div>
    </header>
  );
}

"use client";
import Image from "next/image";
import { Play } from "lucide-react";
import type { GalleryFilm, GalleryItem, GalleryPoster } from "@/lib/gallery-data";
import { usePreview } from "./use-preview";

const SIZES = "(max-width: 639px) 80vw, 470px";
const FRAME = "relative block w-full overflow-hidden rounded-[12px] border border-white/[0.08] sm:rounded-[16px]";

function PlayBadge({ duration }: { duration: string }) {
  return (
    <span className="absolute bottom-2 right-2 inline-flex h-6 items-center gap-1.5 rounded-full bg-[#000000]/55 px-1.5 text-[11.5px] font-medium tabular-nums text-[#ffffff] backdrop-blur-md transition-colors duration-300 group-hover:bg-[#ffffff] group-hover:text-[#0a0a0a] sm:bottom-3 sm:left-3 sm:right-auto sm:h-7 sm:px-2.5">
      <Play className="h-3 w-3 fill-current" /> <span className="hidden sm:inline">{duration}</span>
    </span>
  );
}

function Film({ item, paused }: { item: GalleryFilm; paused: boolean }) {
  const { box, video, playing, videoProps, hoverProps } = usePreview<HTMLSpanElement>({ paused });
  return (
    <span ref={box} {...hoverProps} className={`${FRAME} bg-[#050505] [html.light_&]:bg-[#e4e4e7]`} style={{ aspectRatio: `${item.width} / ${item.height}` }}>
      <Image src={item.image} alt={item.alt} fill sizes={SIZES} className="object-cover" />
      <video ref={video} src={item.preview} {...videoProps} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${playing ? "opacity-100" : "opacity-0"}`} />
      <PlayBadge duration={item.duration} />
    </span>
  );
}

/** A print hanging from a nail under a small spotlight. It swings a little when touched. */
function Print({ item }: { item: GalleryPoster }) {
  return (
    <span className={`${FRAME} bg-[radial-gradient(90%_60%_at_50%_0%,#3a3a3d,#19191b_70%)] px-[17%] pb-[15%] pt-[9%] [html.light_&]:bg-[radial-gradient(90%_60%_at_50%_0%,#ffffff,#e4e4e7_75%)]`}>
      <span className="gallery-print relative block">
        <svg viewBox="0 0 100 22" aria-hidden className="block w-full text-[#8f8f96] [html.light_&]:text-[#a1a1aa]">
          <path d="M12 22 50 3 88 22" fill="none" stroke="currentColor" strokeWidth="0.5" />
          <circle cx="50" cy="3" r="1.5" fill="currentColor" />
        </svg>
        <span className="block bg-[#0c0c0d] p-[3.2%] shadow-[0_26px_40px_-14px_rgba(0,0,0,0.65),0_4px_10px_rgba(0,0,0,0.3)] [html.light_&]:shadow-[0_26px_40px_-16px_rgba(24,24,27,0.45),0_4px_10px_rgba(24,24,27,0.18)]">
          <Image src={item.image} alt={item.alt} width={item.width} height={item.height} sizes="230px" className="block h-auto w-full" />
        </span>
      </span>
    </span>
  );
}

export function GalleryCard({ item, paused, onOpen }: { item: GalleryItem; paused: boolean; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={item.kind === "poster" ? `View poster: ${item.title}` : `Play ${item.title}, ${item.duration}`}
      className="group block w-full cursor-pointer rounded-[16px] text-left outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--sx-bg-0a0a0a)]"
    >
      {item.kind === "film" && <Film item={item} paused={paused} />}
      {item.kind === "poster" && <Print item={item} />}
      {item.kind === "linkedin" && (
        <span className={`${FRAME} bg-[#050505] [html.light_&]:bg-[#e4e4e7]`} style={{ aspectRatio: `${item.width} / ${item.height}` }}>
          <Image src={item.image} alt={item.alt} fill sizes={SIZES} className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" />
          <PlayBadge duration={item.duration} />
        </span>
      )}
      {/* Fixed height, so every piece stands on the same floor whatever its caption says. */}
      <span className="block h-[72px] overflow-hidden px-0.5 pt-3">
        <span className="line-clamp-2 text-[13px] font-medium leading-[1.35] text-white sm:text-[13.5px]">{item.title}</span>
        <span className="mt-0.5 line-clamp-1 text-[12px] leading-[1.45] text-zinc-500 sm:text-[12.5px]">{item.description}</span>
      </span>
    </button>
  );
}

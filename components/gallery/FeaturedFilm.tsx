"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import type { GalleryFilm } from "@/lib/gallery-data";
import { usePreview } from "./use-preview";

/** The film on show: a silent loop that lights the wall around it with its own colours. */
export function FeaturedFilm({ film, paused, onOpen }: { film: GalleryFilm; paused: boolean; onOpen: () => void }) {
  const { box, video, playing, videoProps } = usePreview<HTMLDivElement>({ always: true, paused });
  const glow = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!playing) return;
    const ctx = glow.current?.getContext("2d");
    if (!ctx) return;
    const paint = () => video.current && ctx.drawImage(video.current, 0, 0, 32, 18);
    paint();
    const id = window.setInterval(paint, 90);
    return () => window.clearInterval(id);
  }, [playing, video]);

  return (
    <div ref={box} className="relative">
      <canvas
        ref={glow}
        width={32}
        height={18}
        aria-hidden
        className={`pointer-events-none absolute -inset-x-[3%] -inset-y-[6%] h-[112%] w-[106%] blur-[60px] saturate-150 transition-opacity duration-1000 ${playing ? "opacity-60 [html.light_&]:opacity-30" : "opacity-0"}`}
      />
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Play ${film.title}, ${film.duration}, with sound`}
        className="group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[16px] border border-white/[0.09] bg-[#050505] text-left outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:aspect-video sm:rounded-[20px]"
      >
        <Image src={film.image} alt={film.alt} fill priority sizes="(max-width: 1200px) 100vw, 1136px" className="object-cover" />
        <video ref={video} src={film.preview} {...videoProps} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${playing ? "opacity-100" : "opacity-0"}`} />
        <span className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#000000]/80 to-transparent" />
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-6">
          <span className="min-w-0">
            <span className="block text-[12px] text-[#ffffff]/65">Now showing</span>
            <span className="mt-1 block text-[18px] font-semibold tracking-[-0.03em] text-[#ffffff] sm:text-[22px]">{film.title}</span>
          </span>
          <span className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-[#ffffff] px-4 text-[13px] font-medium text-[#0a0a0a] transition-transform duration-300 group-hover:scale-[1.04]">
            <Play className="h-3.5 w-3.5 fill-current" /> Watch <span className="text-[#0a0a0a]/50">{film.duration}</span>
          </span>
        </span>
      </button>
    </div>
  );
}

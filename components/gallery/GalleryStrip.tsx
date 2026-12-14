"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { GalleryItem } from "@/lib/gallery-data";
import { GalleryCard } from "./GalleryCard";

const ARROW =
  "absolute top-[calc(50%-36px)] z-10 hidden h-14 w-14 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#ffffff] text-[#0a0a0a] shadow-[0_10px_30px_-6px_rgba(0,0,0,0.45)] transition-[opacity,transform] duration-300 hover:scale-105 disabled:pointer-events-none disabled:opacity-0 [@media(hover:hover)]:flex";

/** One long wall, read sideways. Pieces keep their own proportions and share a floor, so the tops step up and down. */
export function GalleryStrip({ items, paused, onOpen }: { items: GalleryItem[]; paused: boolean; onOpen: (id: string) => void }) {
  const list = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = list.current;
    if (!el) return;
    const start = el.scrollLeft < 8;
    const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
    setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);
  useEffect(() => {
    const el = list.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const move = (by: 1 | -1) => {
    const el = list.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: by * Math.min(el.clientWidth * 0.7, 900), behavior: calm ? "auto" : "smooth" });
  };

  const fade = `linear-gradient(90deg, ${edge.start ? "#000" : "transparent"}, #000 clamp(24px, 9vw, 150px), #000 calc(100% - clamp(24px, 9vw, 150px)), ${edge.end ? "#000" : "transparent"})`;

  return (
    <div className="relative mx-[calc(50%-50vw)]">
      <button type="button" aria-label="Scroll back" disabled={edge.start} onClick={() => move(-1)} className={`${ARROW} left-8`}>
        <ArrowLeft className="h-5 w-5" />
      </button>
      <button type="button" aria-label="Scroll on" disabled={edge.end} onClick={() => move(1)} className={`${ARROW} right-8`}>
        <ArrowRight className="h-5 w-5" />
      </button>
      <ul
        ref={list}
        onScroll={measure}
        style={{ maskImage: fade, WebkitMaskImage: fade }}
        className="flex items-end gap-4 overflow-x-auto overscroll-x-contain px-4 pb-2 pt-2 [scrollbar-width:none] sm:gap-6 sm:px-6 md:px-8 xl:px-[calc(50vw-568px)] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, i) => (
          <li
            key={item.id}
            className="gallery-enter w-[calc(var(--w)*0.78px)] shrink-0 sm:w-[calc(var(--w)*1px)]"
            style={{ "--w": item.wallWidth, animationDelay: `${i * 45}ms` } as React.CSSProperties}
          >
            <GalleryCard item={item} paused={paused} onOpen={() => onOpen(item.id)} />
          </li>
        ))}
      </ul>
    </div>
  );
}

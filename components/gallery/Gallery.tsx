"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FEATURED_FILM, GALLERY_ITEMS, type GalleryCategory } from "@/lib/gallery-data";
import { FeaturedFilm } from "./FeaturedFilm";
import { GalleryHero } from "./GalleryHero";
import { GalleryStrip } from "./GalleryStrip";
import { GalleryViewer } from "./GalleryViewer";

const ALL = [FEATURED_FILM, ...GALLERY_ITEMS];
const TABS = ["All", "Films", "Posters", "LinkedIn"] as const satisfies readonly ("All" | GalleryCategory)[];

export function Gallery() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();
  const items = useMemo(() => GALLERY_ITEMS.filter((i) => tab === "All" || i.category === tab), [tab]);

  // Each piece has its own link, e.g. /gallery#intro
  useEffect(() => {
    const read = () => {
      const id = window.location.hash.slice(1);
      setOpenId(ALL.some((i) => i.id === id) ? id : null);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  // After the viewer closes, keyboard users continue from the piece they opened.
  useEffect(() => {
    if (openId) return;
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  }, [openId]);
  const open = (id: string | null) => {
    if (id && !openId) opener.current = document.activeElement as HTMLElement | null;
    setOpenId(id);
    window.history.replaceState(window.history.state, "", id ? `#${id}` : window.location.pathname + window.location.search);
  };

  return (
    <>
      <GalleryHero paused={!!openId} onOpen={open} />

      <div className="pt-20 sm:pt-28">
        <FeaturedFilm film={FEATURED_FILM} paused={!!openId} onOpen={() => open(FEATURED_FILM.id)} />
      </div>

      <section id="collection" aria-labelledby="collection-title" className="scroll-mt-20 pb-16 pt-20 sm:pb-24 sm:pt-28">
        <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-center sm:justify-between">
        <h2 id="collection-title" className="text-[20px] font-semibold tracking-[-0.03em] sm:text-[22px]">
          <span className="text-white">The</span> <span className="text-[#77777d] [html.light_&]:text-[#a1a1aa]">collection</span>
        </h2>
        <div role="group" aria-label="Show" className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none]">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              aria-pressed={tab === t}
              className={`relative h-8 shrink-0 rounded-full px-3.5 text-[12.5px] transition-colors ${tab === t ? "text-[#0a0a0a] [html.light_&]:text-[#ffffff]" : "text-zinc-400 hover:text-white"}`}
            >
              {tab === t && (
                <motion.span layoutId="gallery-tab" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-full bg-[#ffffff] [html.light_&]:bg-[#0f0f11]" />
              )}
              <span className="relative">{t}</span>
            </button>
          ))}
        </div>
        </div>

        <GalleryStrip key={tab} items={items} paused={!!openId} onOpen={open} />
      </section>

      <GalleryViewer items={ALL} openId={openId} onChange={open} />
    </>
  );
}

"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryItem } from "@/lib/gallery-data";

const ROUND = "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ffffff]/10 text-[#ffffff] outline-none transition-colors hover:bg-[#ffffff]/20 focus-visible:ring-2 focus-visible:ring-[#ffffff]/70";
const ACTION = "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#ffffff] px-4 text-[13px] font-medium text-[#0a0a0a] transition-opacity hover:opacity-85";

/** Full-screen viewer. A native dialog, so focus stays inside, Escape closes it and the page behind is inert. */
export function GalleryViewer({ items, openId, onChange }: { items: GalleryItem[]; openId: string | null; onChange: (id: string | null) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const index = items.findIndex((i) => i.id === openId);
  const item = index < 0 ? null : items[index];
  const open = !!item;

  useEffect(() => {
    const d = dialog.current;
    if (!d || !open) return;
    if (!d.open) d.showModal();
    const before = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = before;
      if (d.open) d.close();
    };
  }, [open]);

  const step = (by: number) => onChange(items[(index + by + items.length) % items.length].id);
  const onKeyDown = (e: React.KeyboardEvent) => {
    // The video player uses the arrow keys for seeking.
    if (e.target instanceof HTMLVideoElement) return;
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };

  return (
    <dialog
      ref={dialog}
      aria-label={item ? item.title : "Gallery viewer"}
      onClose={() => onChange(null)}
      onKeyDown={onKeyDown}
      onClick={(e) => (e.target as HTMLElement).dataset.backdrop && onChange(null)}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-[#070708] p-0 text-[#ffffff] backdrop:bg-[#000000]"
    >
      {item && (
        <div data-backdrop="1" className="flex h-full flex-col">
          <div className="flex shrink-0 items-center justify-between px-4 py-3 sm:px-6">
            <span className="text-[12.5px] tabular-nums text-[#ffffff]/55">
              {index + 1} / {items.length}
            </span>
            <button type="button" onClick={() => onChange(null)} aria-label="Close" className={ROUND}>
              <X className="h-[18px] w-[18px]" />
            </button>
          </div>

          <div data-backdrop="1" key={item.id} className="gallery-enter relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
            {item.kind === "film" && (
              <video src={item.src} poster={item.image} controls autoPlay playsInline width={item.width} height={item.height} className="h-auto max-h-full w-auto max-w-full rounded-[12px] bg-[#000000]" />
            )}
            {item.kind === "poster" && (
              <Image src={item.image} alt={item.alt} width={item.width} height={item.height} sizes="90vw" className="h-auto max-h-full w-auto max-w-full rounded-[4px] object-contain" />
            )}
            {item.kind === "linkedin" && (
              <iframe src={item.embedUrl} title={`LinkedIn post: ${item.title}`} allowFullScreen allow="autoplay; fullscreen; encrypted-media" className="aspect-[9/16] h-full max-h-[760px] max-w-full rounded-[12px] border-0 bg-[#000000]" />
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3 px-4 py-4 sm:px-6 sm:py-5">
            <button type="button" onClick={() => step(-1)} aria-label="Previous" className={ROUND}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next" className={ROUND}>
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1 px-1">
              <h2 className="truncate text-[14px] font-medium tracking-[-0.01em]">{item.title}</h2>
              <p className="truncate text-[12.5px] text-[#ffffff]/55">{item.description}</p>
            </div>
            {item.kind === "linkedin" && (
              <a href={item.postUrl} target="_blank" rel="noopener noreferrer" className={ACTION}>
                LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {item.kind === "poster" && item.link && (
              <Link href={item.link.href} className={ACTION}>
                {item.link.label} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

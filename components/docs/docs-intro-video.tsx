"use client";

import { useEffect, useRef } from "react";

/* The Applivo logo animation on the welcome page (always white, 4K) and in the quick start guide (follows the theme). Plays once, silently, and stops on the finished logo.
 * People who ask their device for less motion see only the finished logo. */
function Clip({ name, className }: { name: string; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const showFinished = () => { video.currentTime = 5.9; };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) showFinished();
    else video.play().catch(showFinished);      // some phones block autoplay to save power
  }, []);
  return (
    <video
      ref={ref}
      className={`w-full ${className}`}
      width={1440}
      height={810}
      muted
      playsInline
      preload="auto"
      src={`/docs/videos/applivo-logo-${name}.mp4`}
      tabIndex={-1}
    />
  );
}

export function DocsIntroVideo({ white = false }: { white?: boolean }) {
  if (white) {
    return (
      <div role="img" aria-label="Applivo" className="my-8 overflow-hidden rounded-xl border border-[var(--docs-border)] bg-[#ffffff]">
        <Clip name="white-4k" className="block h-auto" />
      </div>
    );
  }
  return (
    <div role="img" aria-label="Applivo" className="my-8 overflow-hidden rounded-xl border border-[var(--docs-border)] bg-[#0e0e10] [html.light_&]:bg-[#ffffff]">
      <Clip name="dark" className="block h-auto [html.light_&]:hidden" />
      <Clip name="light" className="hidden h-auto [html.light_&]:block" />
    </div>
  );
}

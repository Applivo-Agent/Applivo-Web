"use client";

import { useEffect, useRef } from "react";

/* Plays by itself, muted (browsers block sound until the reader asks for it), while it is on screen.
 * Once the reader pauses it, it stays paused. People who ask their device for less motion start it themselves. */
export function DocsAutoplayVideo({ src, poster, label }: { src: string; poster?: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.muted = true;
    let onScreen = false;
    let pausedByReader = false;
    const onPause = () => { if (onScreen && !document.hidden && !video.ended) pausedByReader = true; };
    const onPlay = () => { pausedByReader = false; };
    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (!onScreen) video.pause();
      else if (!pausedByReader) video.play().catch(() => {});
    }, { threshold: 0.35 });
    video.addEventListener("pause", onPause);
    video.addEventListener("play", onPlay);
    watcher.observe(video);
    return () => {
      watcher.disconnect();
      video.removeEventListener("pause", onPause);
      video.removeEventListener("play", onPlay);
    };
  }, []);

  return (
    <video ref={ref} src={src} poster={poster} aria-label={label} controls muted loop playsInline preload="metadata" className="mx-auto block h-auto w-full max-w-full" />
  );
}

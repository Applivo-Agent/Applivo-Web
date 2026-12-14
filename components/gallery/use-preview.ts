"use client";
import { useEffect, useRef, useState } from "react";

const query = (q: string) => typeof window !== "undefined" && !!window.matchMedia?.(q).matches;

/** True once we know the visitor is fine with motion and is not saving data. False during server render. */
export function useMotionAllowed() {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser preference, unknown while rendering on the server
    setAllowed(!query("(prefers-reduced-motion: reduce)") && !saveData);
  }, []);
  return allowed;
}

/**
 * Plays a silent preview: on hover or focus with a mouse, or while on screen on touch devices.
 * `always` plays whenever the element is on screen. The file is not requested until the first play.
 */
export function usePreview<T extends HTMLElement>({ always = false, paused = false }: { always?: boolean; paused?: boolean } = {}) {
  const box = useRef<T>(null);
  const video = useRef<HTMLVideoElement>(null);
  const allowed = useMotionAllowed();
  const [hovered, setHovered] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || !allowed || typeof IntersectionObserver === "undefined" || !(always || query("(hover: none)"))) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: always ? 0.25 : 0.7 });
    io.observe(el);
    return () => io.disconnect();
  }, [allowed, always]);

  const active = allowed && !paused && (hovered || onScreen);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (active) void v.play()?.catch(() => undefined);
    else v.pause();
  }, [active]);

  return {
    box,
    video,
    playing: playing && active,
    videoProps: { muted: true, loop: true, playsInline: true, preload: "none" as const, "aria-hidden": true, tabIndex: -1, onPlaying: () => setPlaying(true) },
    hoverProps: {
      onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setHovered(true),
      onPointerLeave: () => setHovered(false),
      onFocus: () => setHovered(true),
      onBlur: () => setHovered(false),
    },
  };
}

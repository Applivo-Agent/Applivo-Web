"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";

/**
 * Framer-style animated cover: a short muted loop that autoplays only while on screen.
 * The poster image renders first (and is all that shows with reduced motion or no video).
 */
const MQ = "(prefers-reduced-motion: reduce)";
function subscribe(cb: () => void) {
  const m = window.matchMedia(MQ);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
/** True on the client when motion is allowed; false during SSR so markup matches. */
function useMotionAllowed() {
  return useSyncExternalStore(subscribe, () => !window.matchMedia(MQ).matches, () => false);
}

export function CoverMedia({
  image,
  video,
  alt,
  sizes,
  priority = false,
  className = "",
}: {
  image: string;
  video?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const motionOk = useMotionAllowed();
  const canPlay = motionOk && !!video;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !canPlay) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [canPlay]);

  return (
    <>
      <Image src={image} alt={alt} fill priority={priority} sizes={sizes} className={`object-cover ${className}`} />
      {canPlay && video && (
        <video
          ref={ref}
          src={video}
          poster={image}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
          onPlaying={() => setReady(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"} ${className}`}
        />
      )}
    </>
  );
}

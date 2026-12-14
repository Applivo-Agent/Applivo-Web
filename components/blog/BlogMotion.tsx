"use client";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Fragment, useSyncExternalStore, type ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

const noop = () => () => {};

/**
 * The server cannot know this preference, so the first client render has to match the animated markup.
 * Reading it earlier leaves the text stuck at opacity 0 for people who prefer reduced motion.
 */
function useReducedAfterHydration() {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const reduce = useReducedMotion();
  return hydrated && !!reduce;
}

/** Heading that reveals letter by letter (blur + rise), each word kept together. */
export function RevealText({
  text,
  className,
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedAfterHydration();
  if (reduce) return <span className={className}>{text}</span>;
  let i = 0;
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((word, w) => (
        <Fragment key={w}>
          {w > 0 && " "}
          <span aria-hidden className="inline-block whitespace-nowrap">
            {word.split("").map((ch) => {
              const d = delay + i++ * 0.022;
              return (
                <motion.span
                  key={`${w}-${i}`}
                  className="inline-block"
                  initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.5, delay: d, ease: EASE }}
                >
                  {ch}
                </motion.span>
              );
            })}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

/** Fades and lifts its children into view once, when scrolled to. */
export function FadeUp({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedAfterHydration();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Thin reading-progress bar fixed to the top of the viewport. */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.3,
  });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[#ffffff] [html.light_&]:bg-[#0f0f11]"
    />
  );
}

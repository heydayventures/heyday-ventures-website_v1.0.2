"use client";

import { useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion, type TargetAndTransition } from "framer-motion";

/**
 * Reveals its children once they enter the viewport, with a configurable
 * slide, scale and blur. Unlike <Reveal>, which is a server component driven
 * by CSS scroll timelines, this one works in every browser and can stagger.
 *
 * Reduced motion renders the content plainly, with no transform at all.
 */
export function AnimatedContent({
  children,
  className,
  direction = "vertical",
  distance = 36,
  reverse = false,
  duration = 0.7,
  delay = 0,
  scale = 1,
  blur = 0,
  threshold = 0.15,
  once = true,
}: {
  children: ReactNode;
  className?: string;
  /** Axis the content travels along. */
  direction?: "vertical" | "horizontal";
  /** Travel distance in px. */
  distance?: number;
  /** Travel from the opposite side. */
  reverse?: boolean;
  duration?: number;
  delay?: number;
  /** Starting scale — 0.94 gives a gentle zoom-in. */
  scale?: number;
  /** Starting blur in px. */
  blur?: number;
  /** Fraction of the element that must be visible before it animates. */
  threshold?: number;
  once?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once, amount: threshold });

  if (reduce) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  const axis = direction === "horizontal" ? "x" : "y";
  const offset = reverse ? -distance : distance;

  // Only animate filter when asked: a leftover `filter` value, even blur(0),
  // makes the element a containing block and a new stacking context.
  const from = axis === "x" ? { x: offset } : { y: offset };
  const to = axis === "x" ? { x: 0 } : { y: 0 };
  const initial: TargetAndTransition = blur
    ? { opacity: 0, scale, filter: `blur(${blur}px)`, ...from }
    : { opacity: 0, scale, ...from };
  const settled: TargetAndTransition = blur
    ? { opacity: 1, scale: 1, filter: "blur(0px)", ...to, transitionEnd: { filter: "none" } }
    : { opacity: 1, scale: 1, ...to };

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={initial}
      animate={inView ? settled : undefined}
      transition={{
        duration,
        delay,
        ease: [0.22, 0.61, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

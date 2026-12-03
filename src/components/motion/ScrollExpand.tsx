"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import "./ScrollExpand.css";

/**
 * Opens a block outward as it scrolls into place: it starts inset and rounded,
 * then widens and flattens until it is sitting at full width. Used to give a
 * hero visual a sense of arrival without a video or a parallax library.
 */
export function ScrollExpand({
  children,
  className,
  /** Width the block starts at before expanding. */
  from = "76%",
  /** Width the block settles at. */
  to = "100%",
  /** Corner radius at rest, flattening toward `radiusTo`. */
  radiusFrom = "2rem",
  radiusTo = "1.25rem",
}: {
  children: ReactNode;
  className?: string;
  from?: string;
  to?: string;
  radiusFrom?: string;
  radiusTo?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    // From the block entering the viewport to it reaching the upper third.
    offset: ["start end", "start 0.3"],
  });

  const width = useTransform(scrollYProgress, [0, 1], [from, to]);
  const radius = useTransform(scrollYProgress, [0, 1], [radiusFrom, radiusTo]);
  const opacity = useTransform(scrollYProgress, [0, 0.35], [0.55, 1]);

  if (reduce) {
    return (
      <div ref={ref} className={cn("scroll-expand", className)}>
        <div className="scroll-expand__panel" style={{ width: to }}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className={cn("scroll-expand", className)}>
      <motion.div
        className="scroll-expand__panel"
        style={{ width, borderRadius: radius, opacity }}
      >
        {children}
      </motion.div>
    </div>
  );
}

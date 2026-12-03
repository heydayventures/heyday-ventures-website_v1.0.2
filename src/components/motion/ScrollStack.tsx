"use client";

import { Children, useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import "./ScrollStack.css";

/**
 * Cards that pin one under the next and settle into a deck as the section
 * scrolls. Each card sticks at an increasing offset; cards already parked
 * scale back slightly so the pile reads as depth rather than overlap.
 *
 * Pure CSS sticky + one scroll progress value for the whole section, so there
 * is no per-card scroll listener.
 */
export function ScrollStack({
  children,
  className,
  /** Distance from the top of the viewport the first card parks at, in rem. */
  topOffset = 7,
  /** Extra offset added per card so earlier cards stay peeking, in rem. */
  stagger = 1.6,
  /** How much each parked card shrinks per card landing on top of it. */
  scaleStep = 0.035,
}: {
  children: ReactNode;
  className?: string;
  topOffset?: number;
  stagger?: number;
  scaleStep?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const items = Children.toArray(children);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  if (reduce) {
    return (
      <div className={cn("scroll-stack scroll-stack--plain", className)}>
        {items.map((child, index) => (
          <div key={index} className="scroll-stack__item">
            {child}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div ref={ref} className={cn("scroll-stack", className)}>
      {items.map((child, index) => (
        <StackItem
          key={index}
          index={index}
          count={items.length}
          progress={scrollYProgress}
          topOffset={topOffset}
          stagger={stagger}
          scaleStep={scaleStep}
        >
          {child}
        </StackItem>
      ))}
    </div>
  );
}

function StackItem({
  children,
  index,
  count,
  progress,
  topOffset,
  stagger,
  scaleStep,
}: {
  children: ReactNode;
  index: number;
  count: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  topOffset: number;
  stagger: number;
  scaleStep: number;
}) {
  // The card is at rest until the stack has scrolled past its own slot, then
  // recedes by one step for every card that lands on top of it.
  const start = count > 1 ? index / count : 0;
  const depth = count - 1 - index;
  // Scale only. Fading a parked card makes its surface translucent, and the
  // text of the card beneath it then reads straight through.
  const scale = useTransform(progress, [start, 1], [1, 1 - scaleStep * depth]);

  return (
    <div
      className="scroll-stack__item"
      style={{
        top: `${topOffset + index * stagger}rem`,
        zIndex: index + 1,
      }}
    >
      <motion.div className="scroll-stack__card" style={{ scale }}>
        {children}
      </motion.div>
    </div>
  );
}

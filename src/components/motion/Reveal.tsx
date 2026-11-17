import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Scroll-linked fade-up driven by CSS `animation-timeline: view()`.
 * Content is visible in the SSR HTML (no hydration gate); browsers without
 * scroll timelines simply show it without motion.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  // Scroll timelines are distance-based, so stagger shifts the range instead of time.
  const style = delay
    ? ({ "--reveal-shift": `${Math.round(delay * 100)}%` } as CSSProperties)
    : undefined;

  return (
    <div className={cn("reveal", className)} style={style}>
      {children}
    </div>
  );
}

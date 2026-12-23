"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type ScrollRowProps = HTMLAttributes<HTMLElement> & {
  /** Element for the scrolling row itself (div, nav, ol, ul). */
  as?: ElementType;
  /** Class for the outer wrapper (layout: margins, flex sizing). */
  rowClassName?: string;
  /** Also receives the scrolling element, for callers that scroll it themselves. */
  trackRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
};

/**
 * A horizontally scrolling row that shows when it is cut off: the site hides
 * scrollbars, so a row wider than the screen gets faded edges and round
 * arrow buttons on the side(s) with more to see. Touch, trackpad and Tab
 * still scroll it; the arrows are a mouse convenience (out of the tab order).
 */
export function ScrollRow({ as: Tag = "div", className, rowClassName, trackRef, children, ...rest }: ScrollRowProps) {
  const ref = useRef<HTMLElement | null>(null);
  const setRef = useCallback(
    (node: HTMLElement | null) => {
      ref.current = node;
      if (trackRef) trackRef.current = node as HTMLDivElement | null;
    },
    [trackRef],
  );
  const [edges, setEdges] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const start = el.scrollLeft <= 2;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    setEdges((current) => (current.start === start && current.end === end ? current : { start, end }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    for (const child of el.children) observer.observe(child);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [measure, children]);

  const page = (direction: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: direction * Math.max(160, el.clientWidth * 0.7), behavior: "smooth" });
  };

  return (
    <div
      className={cn("scroll-row", rowClassName)}
      data-start={edges.start || undefined}
      data-end={edges.end || undefined}
    >
      <Tag ref={setRef} className={cn("scroll-row__track", className)} {...rest}>
        {children}
      </Tag>
      {!edges.start ? (
        <button type="button" className="scroll-row__btn scroll-row__btn--prev" tabIndex={-1} aria-label="Scroll left" onClick={() => page(-1)}>
          <ChevronLeft size={16} aria-hidden />
        </button>
      ) : null}
      {!edges.end ? (
        <button type="button" className="scroll-row__btn scroll-row__btn--next" tabIndex={-1} aria-label="Scroll right" onClick={() => page(1)}>
          <ChevronRight size={16} aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

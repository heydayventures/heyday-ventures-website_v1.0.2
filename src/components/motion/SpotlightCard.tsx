"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import "./SpotlightCard.css";

/**
 * A soft crimson glow that follows the mouse across a card.
 *
 * Only paints an overlay via CSS variables — no transforms — so it is safe to
 * wrap cards that run their own layout animations. Touch and pen input are
 * ignored; the glow is a pointer affordance.
 */
export function SpotlightCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    node.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  }

  return (
    <div ref={ref} className={cn("spotlight", className)} onPointerMove={onPointerMove}>
      {children}
    </div>
  );
}

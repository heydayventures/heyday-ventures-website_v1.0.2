"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Reports whether a sticky element has actually parked at its offset.
 *
 * A sticky bar can only mask content once it is stuck — painting the mask all
 * the time would cover whatever sits above the bar at rest. A 1px sentinel
 * placed immediately before the bar, observed with a negative top rootMargin
 * equal to the sticky offset, flips exactly when the bar parks.
 */
export function useStuck(offsetPx: number) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setStuck(!entry.isIntersecting),
      { rootMargin: `-${offsetPx}px 0px 0px 0px`, threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [offsetPx]);

  return { sentinelRef, stuck };
}

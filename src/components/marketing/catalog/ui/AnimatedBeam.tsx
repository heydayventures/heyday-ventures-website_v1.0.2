"use client";

import { useEffect, useId, useState, type RefObject } from "react";
import { useReducedMotion } from "framer-motion";

type Point = { x: number; y: number };

function centerLink(container: DOMRect, from: DOMRect, to: DOMRect): { start: Point; end: Point } {
  const horizontal = from.right <= to.left + 8;
  if (horizontal) {
    return {
      start: { x: from.right - container.left, y: from.top + from.height / 2 - container.top },
      end: { x: to.left - container.left, y: to.top + to.height / 2 - container.top },
    };
  }
  return {
    start: { x: from.left + from.width / 2 - container.left, y: from.bottom - container.top },
    end: { x: to.left + to.width / 2 - container.left, y: to.top - container.top },
  };
}

export function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
}: {
  containerRef: RefObject<HTMLElement | null>;
  fromRef: RefObject<HTMLElement | null>;
  toRef: RefObject<HTMLElement | null>;
}) {
  const reduce = useReducedMotion();
  const gradientId = `catalog-beam-${useId().replace(/:/g, "")}`;
  const [path, setPath] = useState("");
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const update = () => {
      const from = fromRef.current;
      const to = toRef.current;
      const host = containerRef.current;
      if (!from || !to || !host) return;
      const bounds = host.getBoundingClientRect();
      const { start, end } = centerLink(bounds, from.getBoundingClientRect(), to.getBoundingClientRect());
      const dx = end.x - start.x;
      setPath(
        `M ${start.x} ${start.y} C ${start.x + dx * 0.5} ${start.y}, ${start.x + dx * 0.5} ${end.y}, ${end.x} ${end.y}`,
      );
      setSize({ width: bounds.width, height: bounds.height });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    if (fromRef.current) observer.observe(fromRef.current);
    if (toRef.current) observer.observe(toRef.current);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [containerRef, fromRef, toRef]);

  if (!path) return null;

  return (
    <svg
      className="catalog-animated-beam"
      width={size.width}
      height={size.height}
      viewBox={`0 0 ${size.width} ${size.height}`}
      aria-hidden
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#3b9ec2" />
        </linearGradient>
      </defs>
      <path d={path} className="catalog-animated-beam__track" />
      <path
        d={path}
        className={reduce ? "catalog-animated-beam__pulse catalog-animated-beam__pulse--still" : "catalog-animated-beam__pulse"}
        stroke={`url(#${gradientId})`}
      />
    </svg>
  );
}

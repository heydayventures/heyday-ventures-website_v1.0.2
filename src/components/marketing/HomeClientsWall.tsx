"use client";

import { useEffect, useRef } from "react";
import { HOME_CLIENTS } from "@/lib/home-impact";
import { cn } from "@/lib/utils";

/** Auto-scrolling client logo carousel — logos only, no labels or indexes. */
export function HomeClientsWall({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const loop = [...HOME_CLIENTS, ...HOME_CLIENTS];

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        el.dataset.offscreen = entry?.isIntersecting ? "false" : "true";
      },
      { rootMargin: "100px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={rootRef}
      className={cn("client-marquee", className)}
      data-offscreen="true"
      aria-label="Clients"
    >
      <div className="client-marquee__track">
        {loop.map((client, index) => (
          <div
            key={`${client.id}-${index}`}
            className="client-cell-logo"
            title={client.name}
            aria-hidden={index >= HOME_CLIENTS.length || undefined}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={client.logo}
              alt={index < HOME_CLIENTS.length ? client.name : ""}
              loading="eager"
              decoding="async"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

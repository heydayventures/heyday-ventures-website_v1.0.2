"use client";

import { useEffect, useRef } from "react";
import { HOME_CLIENTS } from "@/lib/home-impact";
import { cn } from "@/lib/utils";

/**
 * Circular 3D orbit — auto-rotates, pauses on hover / offscreen.
 * Distinct from the product marquees above.
 */
export function HomeClientsOrbit({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const count = HOME_CLIENTS.length;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        el.dataset.offscreen = entry?.isIntersecting ? "false" : "true";
      },
      { rootMargin: "80px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={rootRef}
      className={cn("client-orbit", className)}
      data-offscreen="true"
      style={{ "--client-count": count } as React.CSSProperties}
      aria-label="Clients"
    >
      <div className="client-orbit__stage">
        <div className="client-orbit__ring">
          {HOME_CLIENTS.map((client, index) => (
            <div
              key={client.id}
              className="client-orbit__item"
              style={{ "--i": index } as React.CSSProperties}
              title={client.name}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={client.logo}
                alt={client.name}
                loading="eager"
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

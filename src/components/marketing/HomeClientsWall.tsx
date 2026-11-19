"use client";

import { useMemo } from "react";
import LogoLoop, { type LogoItem } from "@/components/LogoLoop";
import { HOME_CLIENTS } from "@/lib/home-impact";
import { cn } from "@/lib/utils";

/** Client logo loop — React Bits LogoLoop (Wave preset). */
export function HomeClientsWall({ className }: { className?: string }) {
  const logos = useMemo<LogoItem[]>(
    () =>
      HOME_CLIENTS.map((client) => ({
        node: (
          <span className="client-logo-loop__mark">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={client.logo} alt="" decoding="async" draggable={false} />
          </span>
        ),
        title: client.name,
        ariaLabel: client.name,
      })),
    [],
  );

  return (
    <div className={cn("w-full py-2 text-text sm:py-3", className)}>
      <LogoLoop
        logos={logos}
        speed={120}
        direction="left"
        layout="line"
        labels="below"
        logoHeight={52}
        gap={56}
        bend={0.1}
        focus={0}
        magnify={0.15}
        muted={0}
        tiltX={0}
        tiltY={0}
        fadeOut
        fadeOutWidth={0.12}
        scrollBoost={0.15}
        intro
        hoverSpeed={0}
        pauseOnHover
        scaleOnHover
        draggable
        step={false}
        ariaLabel="Clients"
        className="client-logo-loop"
      />
    </div>
  );
}

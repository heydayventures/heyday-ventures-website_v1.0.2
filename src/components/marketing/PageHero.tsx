"use client";

import type { ReactNode } from "react";
import BackgroundPaths from "@/components/kokonutui/background-paths";

export function PageHero({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <BackgroundPaths
      className="min-h-[min(70vh,560px)] items-stretch justify-end bg-surface text-accent"
      count={36}
      spread={1.05}
      angle={-9}
      speed={0.7}
      interactive
    >
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-14 pt-28 sm:px-6 sm:pb-16 sm:pt-32">
        <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          Heyday Ventures
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.1rem,5vw,3.75rem)] font-semibold leading-[0.98] tracking-tight text-text">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base text-text-muted sm:text-lg">
          {description}
        </p>
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </BackgroundPaths>
  );
}

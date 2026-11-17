"use client";

import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { HOME_IMPACT_STATS, type ImpactStat } from "@/lib/home-impact";
import { cn } from "@/lib/utils";
import "./HomeImpact.css";

const COUNT_MS = 1400;
const TICKS = 24;

function format(value: number, decimals: number) {
  return decimals > 0
    ? value.toFixed(decimals)
    : Math.round(value).toLocaleString("en-IN");
}

/**
 * Server HTML carries the final figures (SEO / no-JS). On mount, stats that are
 * still below the fold are zeroed and counted up once they scroll in — written
 * straight to the DOM so the animation never re-renders React.
 */
function useCountUpOnView(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const nodes = Array.from(
      root.querySelectorAll<HTMLElement>("[data-count-target]"),
    );
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rect = root.getBoundingClientRect();
    const alreadyVisible = rect.top < window.innerHeight && rect.bottom > 0;

    if (reduce || alreadyVisible) {
      root.dataset.active = "true";
      return;
    }

    nodes.forEach((node) => {
      node.textContent = format(0, Number(node.dataset.countDecimals ?? 0));
    });

    let frame = 0;
    const run = () => {
      root.dataset.active = "true";
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / COUNT_MS);
        const eased = 1 - Math.pow(1 - t, 3);
        nodes.forEach((node) => {
          const target = Number(node.dataset.countTarget);
          const decimals = Number(node.dataset.countDecimals ?? 0);
          node.textContent = format(target * eased, decimals);
        });
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        run();
      },
      { threshold: 0.35 },
    );
    io.observe(root);

    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [rootRef]);
}

function StatCell({ stat }: { stat: ImpactStat }) {
  return (
    <li className="impact-stat">
      <p className="font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted">
        {stat.label}
      </p>

      <p className="mt-5 flex items-baseline gap-1 font-display leading-none tracking-tight text-text">
        <span
          className="text-[clamp(2.25rem,4.2vw,3.25rem)] font-semibold tabular-nums"
          data-count-target={stat.target}
          data-count-decimals={stat.decimals}
        >
          {format(stat.target, stat.decimals)}
        </span>
        <span className="text-lg font-semibold text-accent sm:text-xl">
          {stat.unit}
        </span>
      </p>

      <div className="impact-stat__gauge" aria-hidden>
        {Array.from({ length: TICKS }, (_, i) => (
          <span key={i} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-text-muted">{stat.hint}</p>
    </li>
  );
}

export function HomeImpactStats({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  useCountUpOnView(rootRef);

  return (
    <div className={cn(className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            At a glance
          </p>
          <h2 className="mt-2 max-w-2xl font-display text-2xl font-semibold tracking-tight text-text sm:text-3xl">
            Installed projects, capacity & deployments
          </h2>
        </div>
        <p className="max-w-xs text-sm leading-relaxed text-text-muted">
          Field systems and platforms operating across utility and hybrid fleets.
        </p>
      </div>

      <div ref={rootRef} className="impact-panel mt-8">
        <ul className="impact-panel__grid">
          {HOME_IMPACT_STATS.map((stat) => (
            <StatCell key={stat.id} stat={stat} />
          ))}
        </ul>
      </div>
    </div>
  );
}

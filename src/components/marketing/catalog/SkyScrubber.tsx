"use client";

import { useState } from "react";
import type { CatalogProduct } from "@/lib/catalog";
import { AddToBomButton } from "./AddToBomButton";
import { BomToggle } from "./BomToggle";
import { ProtocolBadges } from "./ProtocolBadges";
import { SlidingNumber } from "./ui/SlidingNumber";
import { AnimatedContent } from "@/components/motion/AnimatedContent";
import { SplitText } from "@/components/motion/SplitText";

function horizonOf(product: CatalogProduct) {
  const value = product.stages?.horizonMinutes;
  return typeof value === "number" && value > 0 ? Math.round(value) : 30;
}

function minuteFrom(stage: string | undefined, horizon: number) {
  const value = Number(stage);
  if (!Number.isFinite(value)) return 0;
  return Math.min(horizon, Math.max(0, Math.round(value)));
}

/** Illustrated clear-sky fraction. A cloud crosses the field near the middle of the horizon. */
function clearSkyFraction(minute: number, horizon: number) {
  const center = horizon * 0.55;
  const width = horizon * 0.18;
  const dip = Math.exp(-((minute - center) ** 2) / (2 * width * width));
  return 1 - 0.42 * dip;
}

export function SkyScrubber({ product, stage }: { product: CatalogProduct; stage?: string }) {
  const horizon = horizonOf(product);
  const [minute, setMinute] = useState(() => minuteFrom(stage, horizon));
  const fraction = clearSkyFraction(minute, horizon);
  const ahead = clearSkyFraction(Math.min(horizon, minute + 1), horizon);
  const falling = ahead + 0.01 < fraction;
  const cloudX = 48 + (horizon === 0 ? 0 : (minute / horizon) * 360);

  const ramp = Array.from({ length: horizon + 1 }, (_, index) => {
    const x = 48 + (index / horizon) * 520;
    const y = 188 - clearSkyFraction(index, horizon) * 70;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const markerX = 48 + (minute / horizon) * 520;

  return (
    <>
      <section className="site-shell pb-2 pt-28 sm:pt-32">
        <p className="type-kicker text-xs text-accent">{product.manufacturer}</p>
        <SplitText
          text={product.name}
          className="mt-4 max-w-4xl font-display text-[clamp(2.1rem,5vw,3.5rem)] font-semibold leading-[0.98] tracking-tight text-text"
        />
        <p className="mt-5 max-w-2xl text-base text-text-muted sm:text-lg">{product.summary}</p>

        <AnimatedContent scale={0.96} blur={6} distance={24} duration={0.8} threshold={0.1}>
        <div className="catalog-bento">
          <div className="catalog-bento__wide">
        <label className="catalog-scrub">
          <span>
            Horizon <strong>{`T+${minute} min`}</strong>
            <span className="catalog-scrub__readout">
              Illustrated GHI <SlidingNumber value={Math.round(fraction * 100)} />% of clear sky
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={horizon}
            step={1}
            value={minute}
            aria-valuetext={`T+${minute} minutes, illustrated GHI ${Math.round(fraction * 100)} percent of clear sky`}
            onChange={(event) => setMinute(Number(event.target.value))}
          />
        </label>

        <div className="catalog-viewport">
          <p className="catalog-viewport__kicker">All-sky · cloud vector</p>
          <svg viewBox="0 0 640 230" aria-hidden>
            <g transform={`translate(${cloudX.toFixed(1)} 28)`}>
              <ellipse className="is-fill" cx="34" cy="22" rx="28" ry="14" />
              <ellipse className="is-fill" cx="58" cy="20" rx="22" ry="12" />
              <line className="is-hot" x1="78" y1="22" x2="118" y2="22" />
              <line className="is-hot" x1="108" y1="14" x2="118" y2="22" />
              <line className="is-hot" x1="108" y1="30" x2="118" y2="22" />
            </g>
            <text x="48" y="168">
              GHI ramp
            </text>
            <line x1="48" y1="188" x2="568" y2="188" />
            <polyline className="is-hot" points={ramp} />
            <line x1={markerX} y1="108" x2={markerX} y2="188" />
          </svg>
        </div>
          </div>
          <aside className="catalog-bento__side">
            <p className="catalog-note">
              {falling
                ? "GHI is falling through this minute. EMS holds BESS reserve so the plant can ride the ramp."
                : "EMS holds BESS reserve against this cloud vector so the ramp does not pull the plant off its schedule."}
            </p>
            {product.protocolBadges.length > 0 ? (
              <section className="catalog-block" aria-labelledby="sky-protocol-title">
                <h2 id="sky-protocol-title">Protocols</h2>
                <ProtocolBadges badges={product.protocolBadges} />
              </section>
            ) : null}
            <section className="catalog-block" aria-labelledby="sky-spec-title">
              <h2 id="sky-spec-title">Specs</h2>
              <dl className="catalog-specs">
                {Object.entries(product.specs).map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <div className="catalog-card__actions">
              <BomToggle />
              <AddToBomButton productId={product.slug} sku={product.sku} name={product.name} />
            </div>
          </aside>
        </div>
        </AnimatedContent>
      </section>
    </>
  );
}

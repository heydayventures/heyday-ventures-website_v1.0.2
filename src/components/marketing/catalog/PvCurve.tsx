"use client";

import Link from "next/link";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import type { CatalogProduct } from "@/lib/catalog";
import { AddToBomButton } from "./AddToBomButton";
import { BomToggle } from "./BomToggle";
import { SlidingNumber } from "./ui/SlidingNumber";
import { AnimatedContent } from "@/components/motion/AnimatedContent";
import { SplitText } from "@/components/motion/SplitText";

const FAULT_LABELS: Record<string, string> = {
  healthy: "Healthy",
  shading: "Shading / bypass diode",
  "series-resistance": "Series resistance",
  soiling: "Soiling",
};

const FAULT_COPY: Record<string, string> = {
  healthy: "A single knee from short-circuit current to open-circuit voltage.",
  shading: "A stepped curve where a bypass diode carries the shaded substring.",
  "series-resistance": "A softer knee and a lower fill factor as series resistance rises.",
  soiling: "The same knee, with current scaled down by soiling on the string.",
};

function faultIds(product: CatalogProduct) {
  const faults = product.stages?.faults;
  if (Array.isArray(faults) && faults.every((item) => typeof item === "string") && faults.length > 0) {
    return faults;
  }
  return ["healthy", "shading", "series-resistance", "soiling"];
}

function knee(voltage: number, center: number, sharpness: number) {
  return 1 / (1 + Math.exp((voltage - center) * sharpness));
}

function currentAt(fault: string, voltage: number) {
  if (fault === "shading") {
    return Math.min(1, 0.48 * knee(voltage, 0.34, 20) + 0.52 * knee(voltage, 0.8, 16));
  }
  if (fault === "series-resistance") {
    return Math.max(0, knee(voltage, 0.7, 7) * (1 - 0.22 * voltage));
  }
  if (fault === "soiling") return 0.7 * knee(voltage, 0.8, 18);
  return knee(voltage, 0.8, 18);
}

function trace(fault: string) {
  return Array.from({ length: 49 }, (_, index) => {
    const voltage = index / 48;
    const current = currentAt(fault, voltage);
    return { voltage, current, power: voltage * current };
  });
}

function peak(points: Array<{ voltage: number; power: number }>) {
  return points.reduce((best, point) => (point.power > best.power ? point : best));
}

function line(points: Array<{ x: number; y: number }>) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(" ");
}

export function PvCurve({ product, stage }: { product: CatalogProduct; stage?: string }) {
  const reduce = useReducedMotion();
  const faults = faultIds(product);
  const fault = faults.includes(stage ?? "") ? (stage as string) : (faults[0] ?? "healthy");
  const selected = trace(fault);
  const healthy = trace("healthy");
  const powerScale = Math.max(...healthy.map((point) => point.power), 0.01);
  const selectedPeak = peak(selected);
  const healthyPeak = peak(healthy);
  const voltagePct = Math.round(selectedPeak.voltage * 100);
  const lossPct = Math.max(0, Math.round((1 - selectedPeak.power / healthyPeak.power) * 100));

  const mapCurve = (
    points: Array<{ voltage: number; current: number; power: number }>,
    originX: number,
    mode: "current" | "power",
  ) =>
    points.map((point) => ({
      x: originX + point.voltage * 220,
      y: 36 + 150 * (1 - (mode === "current" ? point.current : point.power / powerScale)),
    }));

  return (
    <>
      <section className="site-shell pb-2 pt-28 sm:pt-32">
        <p className="type-kicker text-xs text-accent">{product.manufacturer}</p>
        <SplitText
          text={product.name}
          className="mt-4 max-w-4xl font-display text-[clamp(2.1rem,5vw,3.5rem)] font-semibold leading-[0.98] tracking-tight text-text"
        />
        <p className="mt-5 max-w-2xl text-base text-text-muted sm:text-lg">{product.summary}</p>
        <div className="catalog-logger__switch">
          <LayoutGroup id="pv-fault">
            <div className="catalog-switch" role="navigation" aria-label="Fault">
              {faults.map((id) => {
                const on = id === fault;
                return (
                  <Link
                    key={id}
                    scroll={false} href={`/products/${product.slug}?stage=${encodeURIComponent(id)}`}
                    className="catalog-switch__link"
                    aria-current={on ? "true" : undefined}
                  >
                    {on && !reduce ? (
                      <motion.span
                        layoutId="pv-fault-pill"
                        aria-hidden
                        className="catalog-switch__pill"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                      />
                    ) : null}
                    <span className="catalog-switch__label">{FAULT_LABELS[id] ?? id}</span>
                  </Link>
                );
              })}
            </div>
          </LayoutGroup>
          <BomToggle />
        </div>
        <AnimatedContent scale={0.96} blur={6} distance={24} duration={0.8} threshold={0.1}>
        <div className="catalog-bento">
          <div className="catalog-bento__wide">
        <div className="catalog-curve-panel">
          <svg className="catalog-curve" viewBox="0 0 640 230" role="img" aria-label={`${FAULT_LABELS[fault] ?? fault} I-V and P-V curves`}>
            <text x="48" y="22">
              I-V
            </text>
            <text x="360" y="22">
              P-V
            </text>
            <line x1="48" y1="186" x2="268" y2="186" />
            <line x1="48" y1="36" x2="48" y2="186" />
            <line x1="360" y1="186" x2="580" y2="186" />
            <line x1="360" y1="36" x2="360" y2="186" />
            {fault !== "healthy" ? (
              <>
                <path className="is-ref" d={line(mapCurve(healthy, 48, "current"))} />
                <path className="is-ref" d={line(mapCurve(healthy, 360, "power"))} />
              </>
            ) : null}
            <path className="is-live" d={line(mapCurve(selected, 48, "current"))} />
            <path className="is-live" d={line(mapCurve(selected, 360, "power"))} />
          </svg>
        </div>
            <dl className="catalog-curve__readouts">
              <div>
                <dt>Illustrated voltage</dt>
                <dd>
                  <SlidingNumber value={voltagePct} />%
                </dd>
              </div>
              <div>
                <dt>Illustrated loss</dt>
                <dd>
                  <SlidingNumber value={lossPct} />%
                </dd>
              </div>
            </dl>
        <p className="catalog-note">
          {FAULT_COPY[fault] ?? "Illustrative string shape for the selected fault."} Measured limits are on the
          datasheet.
        </p>
          </div>
          <aside className="catalog-bento__side">
            <section className="catalog-block" aria-labelledby="pv-spec-title">
              <h2 id="pv-spec-title">Specs</h2>
              <dl className="catalog-specs">
                {Object.entries(product.specs).map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              {product.datasheetUrl ? (
                <a className="catalog-datasheet" href={product.datasheetUrl}>
                  Datasheet
                </a>
              ) : (
                <Link className="catalog-datasheet" href="/contact">
                  Request datasheet
                </Link>
              )}
            </section>
            <div className="catalog-card__actions">
              <AddToBomButton productId={product.slug} sku={product.sku} name={product.name} />
            </div>
          </aside>
        </div>
        </AnimatedContent>
      </section>
    </>
  );
}

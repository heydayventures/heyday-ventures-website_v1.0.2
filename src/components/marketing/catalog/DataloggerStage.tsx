"use client";

import Image from "next/image";
import Link from "next/link";
import { productGallery } from "@/lib/product-images";
import { ScrollRow } from "@/components/ScrollRow";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { isConfirmedSpec, type CatalogProduct } from "@/lib/catalog";
import { AddToBomButton } from "./AddToBomButton";
import { mountDinRail } from "./din-rail";
import { OglViewport } from "./OglViewport";
import { BorderBeam } from "./ui/BorderBeam";
import { SlidingNumber } from "./ui/SlidingNumber";
import { AnimatedContent } from "@/components/motion/AnimatedContent";

const MODEL_ORDER = ["hs-dl-330", "hs-dl-370-pro", "hs-dl-370-pro-analog"];

const SPEC_ROWS = ["RS-485", "Analog inputs", "Uplink", "Buffer"] as const;

const PORTS = [
  { id: "rs485", label: "RS-485", x: 36, y: 78, w: 92, h: 88 },
  { id: "analog", label: "Analog AI", x: 146, y: 86, w: 52, h: 72 },
  { id: "ethernet", label: "Ethernet", x: 214, y: 78, w: 48, h: 28 },
  { id: "cell", label: "4G", x: 214, y: 122, w: 54, h: 36 },
  { id: "buffer", label: "Store-and-forward", x: 150, y: 36, w: 88, h: 22 },
] as const;

const HOT_PORTS: Record<string, readonly string[]> = {
  "hs-dl-330": ["rs485"],
  "hs-dl-370-pro": ["rs485", "ethernet", "cell", "buffer"],
  "hs-dl-370-pro-analog": ["rs485", "analog", "ethernet", "cell", "buffer"],
};

function Callout({ value }: { value: string }) {
  const digits = /^(\d+)/.exec(value);
  if (!digits) return value;
  return (
    <>
      <SlidingNumber value={digits[1]} />
      {value.slice(digits[1].length)}
    </>
  );
}

function rank(slug: string) {
  const index = MODEL_ORDER.indexOf(slug);
  return index === -1 ? MODEL_ORDER.length : index;
}

function portList(product: CatalogProduct) {
  const ports = product.stages?.ports;
  if (!Array.isArray(ports)) return [];
  return ports.filter((item): item is string => typeof item === "string");
}

export function DataloggerStage({
  title,
  summary,
  products,
  model,
}: {
  title: string;
  summary: string;
  products: CatalogProduct[];
  model: string;
}) {
  const reduce = useReducedMotion();
  const ordered = [...products].sort((a, b) => rank(a.slug) - rank(b.slug));
  const active = ordered.find((product) => product.slug === model) ?? ordered[0];
  const ports = active ? portList(active) : [];

  return (
    <>
      <section className="site-shell pb-2 pt-6 sm:pt-8">
        <div className="catalog-split">
          <div>
            <p className="type-kicker text-xs text-accent">Heyday edge hardware</p>
            <h1 className="mt-4 font-display text-[clamp(2.1rem,5vw,3.5rem)] font-semibold leading-[0.98] tracking-tight text-text">{title}</h1>
            <p className="mt-5 max-w-xl text-base text-text-muted sm:text-lg">{summary}</p>
            <div className="catalog-logger__switch">
              <LayoutGroup id="logger-model">
                <div className="catalog-switch" role="navigation" aria-label="Logger model">
                  {ordered.map((product) => {
                    const on = product.slug === active?.slug;
                    return (
                      <Link
                        key={product.slug}
                        scroll={false} href={`/products/dataloggers/${product.slug}`}
                        className="catalog-switch__link"
                        aria-current={on ? "true" : undefined}
                      >
                        {on && !reduce ? (
                          <motion.span
                            layoutId="logger-model-pill"
                            aria-hidden
                            className="catalog-switch__pill"
                            transition={{ type: "spring", stiffness: 420, damping: 36 }}
                          />
                        ) : null}
                        <span className="catalog-switch__label">{product.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </LayoutGroup>
            </div>
            {active ? (
              <>
                {/* Keyed by model so the summary and ports re-enter on every switch. */}
                <AnimatedContent key={active.slug} distance={16} duration={0.45}>
                  <p className="catalog-card__summary">{active.summary}</p>
                  <ul className="catalog-port-list">
                    {ports.map((port) => (
                      <li key={port}>{port}</li>
                    ))}
                  </ul>
                </AnimatedContent>
                <AddToBomButton productId={active.slug} sku={active.sku} name={active.name} />
              </>
            ) : (
              <p className="catalog-empty">No dataloggers are listed yet.</p>
            )}
          </div>
          <AnimatedContent scale={0.95} blur={6} distance={20} duration={0.8}>
          {active && productGallery(active.slug).length > 0 ? (
            // The model's own photo, swapped with a short fade when the model changes.
            <figure className="catalog-stage catalog-stage--photo">
              <AnimatedContent key={active.slug} distance={10} duration={0.4}>
                <Image
                  src={productGallery(active.slug)[0].src}
                  alt={productGallery(active.slug)[0].alt}
                  width={productGallery(active.slug)[0].width ?? 1200}
                  height={productGallery(active.slug)[0].height ?? 750}
                  priority
                  sizes="(min-width: 1024px) 44vw, 100vw"
                />
              </AnimatedContent>
              <figcaption className="catalog-stage__caption">
                {active.name}
                <span>{productGallery(active.slug)[0].credit}</span>
              </figcaption>
            </figure>
          ) : (
            // No photo yet: the 3D DIN-rail drawing.
            <OglViewport
              className="catalog-stage"
              mount={mountDinRail}
              highlight={active?.slug}
              fallback={<PortFace model={active?.slug} />}
            />
          )}
          </AnimatedContent>
        </div>
      </section>

      <div className="site-shell pb-16">
        <AnimatedContent distance={30} threshold={0.08}>
        <section className="catalog-compare" aria-labelledby="logger-spec-title">
          <h2 id="logger-spec-title">Model specs</h2>
          {ordered.length === 0 ? (
            <p className="catalog-empty">Specs will appear when the logger models are published.</p>
          ) : (
            <ScrollRow className="catalog-table-wrap" rowClassName="scroll-row--plain">
              <table className="catalog-table">
                <thead>
                  <tr>
                    <th scope="col">Spec</th>
                    {ordered.map((product) => (
                      <th
                        key={product.slug}
                        scope="col"
                        className={product.slug === active?.slug ? "is-active" : undefined}
                      >
                        {product.slug === active?.slug ? (
                          <BorderBeam>
                            <span className="catalog-table__sku">{product.sku}</span>
                            <span className="catalog-table__oem">{product.manufacturer}</span>
                          </BorderBeam>
                        ) : (
                          <>
                            <span className="catalog-table__sku">{product.sku}</span>
                            <span className="catalog-table__oem">{product.manufacturer}</span>
                          </>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SPEC_ROWS.map((row) => (
                    <tr
                      key={row}
                      className={
                        new Set(ordered.map((product) => product.specs[row] ?? "")).size > 1
                          ? "is-diff"
                          : undefined
                      }
                    >
                      <th scope="row">{row}</th>
                      {ordered.map((product) => (
                        <td
                          key={product.slug}
                          className={product.slug === active?.slug ? "is-active" : undefined}
                        >
                          {isConfirmedSpec(product.specs[row] ?? "") ? (
                            <Callout value={product.specs[row]} />
                          ) : (
                            <span className="catalog-table__none">Not published yet</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollRow>
          )}
        </section>
        </AnimatedContent>
      </div>
    </>
  );
}

function PortFace({ model }: { model?: string }) {
  const hot = new Set(HOT_PORTS[model ?? ""] ?? []);
  return (
    <svg className="catalog-portface" viewBox="0 0 320 240" role="img" aria-label="Logger port face">
      <rect x="28" y="214" width="264" height="8" rx="2" />
      <rect x="48" y="48" width="224" height="150" rx="6" />
      {PORTS.map((port) => (
        <g key={port.id} className={hot.has(port.id) ? "is-hot" : undefined}>
          <rect x={port.x} y={port.y} width={port.w} height={port.h} rx="3" />
          <text x={port.x + port.w / 2} y={port.y + port.h / 2 + 3} textAnchor="middle">
            {port.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

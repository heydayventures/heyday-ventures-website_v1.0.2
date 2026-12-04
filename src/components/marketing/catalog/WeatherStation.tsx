"use client";

import Image from "next/image";
import Link from "next/link";
import { productImage } from "@/lib/product-images";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { AddToBomButton } from "./AddToBomButton";
import { BomToggle } from "./BomToggle";
import { ProtocolBadges } from "./ProtocolBadges";
import { SensorMatrix } from "./SensorMatrix";
import { WeatherScene } from "./WeatherScene";
import { useStuck } from "./useStuck";
import { PhotoComingSoon } from "./PhotoComingSoon";
import { AnimatedContent } from "@/components/motion/AnimatedContent";
import { ScrollExpand } from "@/components/motion/ScrollExpand";
import type { CatalogProduct } from "@/lib/catalog";
import { SplitText } from "@/components/motion/SplitText";
import { SpotlightCard } from "@/components/motion/SpotlightCard";

/**
 * Filter tabs. `products` names the catalog sub-discipline whose sensors the
 * tab lists, when it differs from the tab's own id: a DHI station uses the
 * same pyranometers as GHI/GTI, but only the shaded one lights up on the mast.
 */
const DISCIPLINES: readonly { id: string; label: string; pin: string; products?: string }[] = [
  { id: "pyranometer", label: "Pyranometer", pin: "GHI" },
  { id: "dhi", label: "DHI", pin: "DHI", products: "pyranometer" },
  { id: "dni", label: "DNI", pin: "DNI" },
  { id: "cloud-cover", label: "Cloud cover", pin: "Cloud" },
  { id: "rain", label: "Rain", pin: "Rain" },
  { id: "module-temp", label: "Module temp", pin: "Module" },
  { id: "ambient-temp", label: "Ambient temp", pin: "Ambient" },
  { id: "soiling", label: "Soiling", pin: "Soiling" },
];


function stationHref(discipline: string, compare: string[]) {
  const params = new URLSearchParams();
  params.set("discipline", discipline);
  if (compare.length > 0) params.set("compare", compare.join(","));
  return `/products/weather-monitoring-station?${params.toString()}`;
}

export function WeatherStation({
  title,
  summary,
  products,
  discipline,
  compare,
}: {
  title: string;
  summary: string;
  products: CatalogProduct[];
  discipline: string;
  compare: string[];
}) {
  const reduce = useReducedMotion();
  const { sentinelRef, stuck } = useStuck(84);
  const active = DISCIPLINES.find((item) => item.id === discipline) ?? DISCIPLINES[0];
  const inDiscipline = products.filter(
    (product) => product.subDiscipline === (active.products ?? active.id),
  );
  const columns = compare
    .map((slug) => inDiscipline.find((product) => product.slug === slug))
    .filter((product): product is CatalogProduct => Boolean(product))
    .slice(0, 3);
  const compareFull = columns.length >= 3;

  return (
    <>
      <section className="site-shell pb-2 pt-20 sm:pt-24 lg:pt-20">
        <p className="type-kicker text-xs text-accent">Weather station</p>
        <SplitText
          text={title}
          className="mt-3 max-w-3xl font-display text-[clamp(1.9rem,4.2vw,3.1rem)] font-semibold leading-[0.98] tracking-tight text-text"
        />
        <p className="mt-3 max-w-2xl text-base text-text-muted sm:text-lg">{summary}</p>
        <ScrollExpand className="mt-5 sm:mt-6">
          <WeatherScene activeDiscipline={active.id} activeLabel={active.label} />
        </ScrollExpand>
      </section>

      <div className="site-shell pb-16">
        <div ref={sentinelRef} aria-hidden className="catalog-sticky-sentinel" />
        <div className={stuck ? "catalog-discipline is-stuck" : "catalog-discipline"}>
          <div className="catalog-discipline__bar">
            <LayoutGroup id="wms-discipline">
              <div className="catalog-switch" role="navigation" aria-label="Sensor discipline">
                {DISCIPLINES.map((item) => {
                  const on = item.id === active.id;
                  return (
                    <Link
                      key={item.id}
                      scroll={false} href={stationHref(item.id, [])}
                      className="catalog-switch__link"
                      aria-current={on ? "true" : undefined}
                    >
                      {on && !reduce ? (
                        <motion.span
                          layoutId="wms-discipline-pill"
                          aria-hidden
                          className="catalog-switch__pill"
                          transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        />
                      ) : null}
                      <span className="catalog-switch__label">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </LayoutGroup>
            <BomToggle />
          </div>
        </div>

        {inDiscipline.length === 0 ? (
          <p className="catalog-empty">No sensors are listed for {active.label}.</p>
        ) : (
          <ul className="catalog-sensors">
            {inDiscipline.map((product, index) => {
              const selected = columns.some((column) => column.slug === product.slug);
              const next = selected
                ? columns.filter((column) => column.slug !== product.slug).map((column) => column.slug)
                : [...columns.map((column) => column.slug), product.slug];
              return (
                <li key={product.slug}>
                  <AnimatedContent
                    className="catalog-grid__cell"
                    delay={(index % 2) * 0.07}
                    distance={26}
                    scale={0.97}
                    duration={0.55}
                  >
                  <SpotlightCard>
                  <div className="catalog-card">
                  {(() => {
                    const photo = productImage(product.slug);
                    return photo ? (
                      <div className="catalog-card__photo">
                        <Image
                          src={photo.src}
                          alt={photo.alt}
                          width={960}
                          height={600}
                          sizes="(min-width: 800px) 50vw, 100vw"
                        />
                      </div>
                    ) : (
                      <div className="catalog-card__photo catalog-card__photo--soon">
                        <PhotoComingSoon />
                      </div>
                    );
                  })()}
                  <p className="catalog-card__sku">{product.sku}</p>
                  <h2>{product.name}</h2>
                  <p className="catalog-card__oem">{product.manufacturer}</p>
                  <p className="catalog-card__summary">{product.summary}</p>
                  <ProtocolBadges badges={product.protocolBadges} />
                  <div className="catalog-card__actions">
                    {selected || !compareFull ? (
                      <Link
                        scroll={false} href={stationHref(active.id, next)}
                        className="catalog-chip"
                        aria-current={selected ? "true" : undefined}
                      >
                        {selected ? "Remove" : "Compare"}
                      </Link>
                    ) : (
                      <span className="catalog-chip" aria-disabled="true">
                        Compare
                      </span>
                    )}
                    <AddToBomButton productId={product.slug} sku={product.sku} name={product.name} />
                  </div>
                  </div>
                  </SpotlightCard>
                  </AnimatedContent>
                </li>
              );
            })}
          </ul>
        )}

        <AnimatedContent distance={30} threshold={0.08}>
          <SensorMatrix products={inDiscipline} compare={columns.map((product) => product.slug)} />
        </AnimatedContent>
      </div>
    </>
  );
}

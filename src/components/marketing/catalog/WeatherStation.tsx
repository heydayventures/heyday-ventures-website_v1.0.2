"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WmsIcon } from "./WmsIcon";
import { WeatherScene } from "./WeatherScene";
import { StationKits } from "./StationKits";
import { ScrollExpand } from "@/components/motion/ScrollExpand";
import { sensorDisciplineHref, type CatalogProduct } from "@/lib/catalog";
import { WMS_MEASUREMENTS } from "@/lib/wms-measurements";

/**
 * The weather station: the mast drawing, then one row per measurement. A row
 * folds open on hover / focus with what it does on site and a link to its
 * sensor cards (/products/sensors?type=…), like the product hub's groups.
 */
export function WeatherStation({
  title,
  summary,
  products,
}: {
  title: string;
  summary: string;
  products: CatalogProduct[];
}) {
  return (
    <>
      <section className="site-shell pb-2 pt-20 sm:pt-24 lg:pt-20">
        <p className="type-kicker text-xs text-accent">Weather station</p>
        <h1 className="mt-3 max-w-3xl font-display text-[clamp(1.9rem,4.2vw,3.1rem)] font-semibold leading-[0.98] tracking-tight text-text">{title}</h1>
        <p className="mt-3 max-w-2xl text-base text-text-muted sm:text-lg">{summary}</p>
        <ScrollExpand className="mt-5 sm:mt-6">
          <WeatherScene />
        </ScrollExpand>
      </section>

      <section id="wms-sensors" className="site-shell scroll-mt-24 pb-16" aria-labelledby="wms-stack-title">
        <div className="wms-stack__head">
          <p className="type-kicker text-xs text-accent">Sensors by measurement</p>
          <h2 id="wms-stack-title" className="pdp-h2">
            Pick what you need to measure
          </h2>
          <p className="pdp-lead">Point at a measurement to see what it does on site, then open its sensors.</p>
        </div>
        <ol className="wms-stack">
          {WMS_MEASUREMENTS.map((item, index) => {
            const count = products.filter((product) => product.subDiscipline === item.id).length;
            const href = sensorDisciplineHref(item.id);
            return (
              <li key={item.id} id={`disc-${item.id}`} className="wms-disc">
                <div className="wms-disc__head">
                  <span className="wms-disc__art" aria-hidden>
                    <WmsIcon kind={item.id} />
                  </span>
                  <span className="wms-disc__index" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="wms-disc__text">
                    <Link href={href} className="wms-disc__title">
                      {item.name}
                    </Link>
                    <span>{item.measures}</span>
                    <span className="wms-uses" aria-label={`Used for: ${item.uses.join(", ")}`}>
                      <em aria-hidden>Used for</em>
                      {item.uses.map((use) => (
                        <i key={use} aria-hidden>
                          {use}
                        </i>
                      ))}
                    </span>
                  </span>
                  <span className="wms-disc__count">
                    {count === 0 ? "Coming soon" : `${count} ${count === 1 ? "sensor" : "sensors"}`}
                  </span>
                </div>
                <div className="wms-disc__more">
                  <div>
                    <div className="wms-disc__panel">
                      <p className="wms-disc__onsite">
                        <strong>On site</strong>
                        {item.onSite}
                      </p>
                      {count === 0 ? (
                        <Link
                          href={`/contact?topic=datasheet&product=${encodeURIComponent(item.name)}`}
                          className="wms-cta wms-cta--quiet"
                          tabIndex={-1}
                        >
                          <span className="wms-cta__text">
                            <strong>Ask about {item.label}</strong>
                            <small>We&apos;ll suggest a sensor</small>
                          </span>
                          <span className="wms-cta__arrow" aria-hidden>
                            <ArrowRight size={16} />
                          </span>
                        </Link>
                      ) : (
                        <Link href={href} className="wms-cta" tabIndex={-1}>
                          <span className="wms-cta__text">
                            <strong>Explore the range</strong>
                            <small>
                              {count} {count === 1 ? "model" : "models"} · compare &amp; quote
                            </small>
                          </span>
                          <span className="wms-cta__arrow" aria-hidden>
                            <ArrowRight size={16} />
                          </span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <StationKits />
      </section>
    </>
  );
}

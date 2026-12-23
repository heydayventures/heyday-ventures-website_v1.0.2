"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { ThumbRail } from "./ThumbRail";
import { WmsIcon } from "./WmsIcon";
import { WeatherScene } from "./WeatherScene";
import { StationKits } from "./StationKits";
import { ScrollExpand } from "@/components/motion/ScrollExpand";
import { sensorDisciplineHref, type CatalogProduct } from "@/lib/catalog";
import { WMS_MEASUREMENTS } from "@/lib/wms-measurements";

/**
 * The weather station: the mast drawing, then one row per measurement. Every
 * row starts open (what it does on site, its sensors, a link to all of them);
 * the round chevron button folds a row away, and "Collapse all" folds them all.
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
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const allCollapsed = collapsed.size === WMS_MEASUREMENTS.length;
  const toggle = (id: string) =>
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () =>
    setCollapsed(allCollapsed ? new Set() : new Set(WMS_MEASUREMENTS.map((item) => item.id)));

  return (
    <>
      <section className="site-shell pb-2 pt-20 sm:pt-24 lg:pt-20">
        <div className="wms-intro">
          <div>
            <p className="type-kicker text-xs text-accent">Built for solar power plants</p>
            <h1 className="mt-3 max-w-3xl font-display text-[clamp(1.9rem,4.2vw,3.1rem)] font-semibold leading-[0.98] tracking-tight text-text">{title}</h1>
            <p className="mt-3 max-w-2xl text-base text-text-muted sm:text-lg">{summary}</p>
            <ul className="wms-intro__points" aria-label="Key features">
              <li>Multi-parameter sensing</li>
              <li>Battery backup, low power</li>
              <li>Flexible connectivity</li>
            </ul>
          </div>
        </div>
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
          <div className="wms-stack__lead">
            <p className="pdp-lead">What each measurement does on site, and the sensors we supply for it.</p>
            <button type="button" className="wms-stack__all" onClick={toggleAll} aria-pressed={allCollapsed}>
              <ChevronDown size={15} aria-hidden className={allCollapsed ? undefined : "is-open"} />
              {allCollapsed ? "Expand all" : "Collapse all"}
            </button>
          </div>
        </div>
        <ol className="wms-stack">
          {WMS_MEASUREMENTS.map((item, index) => {
            const range = products.filter((product) => product.subDiscipline === item.id && product.published);
            const count = range.length;
            const href = sensorDisciplineHref(item.id);
            const open = !collapsed.has(item.id);
            const panelId = `disc-${item.id}-panel`;
            return (
              <li key={item.id} id={`disc-${item.id}`} className="wms-disc" data-open={open}>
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
                  </span>
                  {count === 0 && !item.related ? <span className="wms-disc__count">Coming soon</span> : <span aria-hidden />}
                  <button
                    type="button"
                    className="wms-disc__toggle"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => toggle(item.id)}
                  >
                    <span className="sr-only">
                      {open ? "Hide" : "Show"} {item.name} details
                    </span>
                    <ChevronDown size={18} aria-hidden />
                  </button>
                </div>
                <div className="wms-disc__more" id={panelId} inert={!open}>
                  <div>
                    <div className="wms-disc__panel">
                      <div className="wms-disc__about">
                        <p className="wms-disc__onsite">
                          <strong>On site</strong>
                          {item.onSite}
                        </p>
                        <p className="wms-uses">
                          <em>Used for</em>
                          {item.uses.map((use) => (
                            <i key={use}>{use}</i>
                          ))}
                        </p>
                      </div>
                      <ThumbRail products={range} kind={item.id} label={item.name} />
                      <div className="wms-disc__foot">
                      {count === 0 && item.related ? (
                        <Link href={item.related.href} className="wms-cta">
                          <span className="wms-cta__text">
                            <strong>See {item.related.name}</strong>
                            <small>{item.related.line}</small>
                          </span>
                          <span className="wms-cta__arrow" aria-hidden>
                            <ArrowRight size={16} />
                          </span>
                        </Link>
                      ) : count === 0 ? (
                        <Link
                          href={`/contact?topic=datasheet&product=${encodeURIComponent(item.name)}`}
                          className="wms-cta wms-cta--quiet"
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
                        <Link href={href} className="wms-cta">
                          <span className="wms-cta__text">
                            <strong>
                              See all {item.label} sensors
                            </strong>
                            <small>Compare specs &amp; add to quote</small>
                          </span>
                          <span className="wms-cta__arrow" aria-hidden>
                            <ArrowRight size={16} />
                          </span>
                        </Link>
                      )}
                      </div>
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

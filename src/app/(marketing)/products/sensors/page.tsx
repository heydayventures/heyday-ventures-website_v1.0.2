import type { Metadata } from "next";
import Link from "next/link";
import { CategoryHeader } from "@/components/marketing/catalog/CategoryGrid";
import { SensorCards } from "@/components/marketing/catalog/SensorCards";
import { SensorMatrix } from "@/components/marketing/catalog/SensorMatrix";
import { sensorDisciplineHref } from "@/lib/catalog";
import { getCatalogCategory } from "@/lib/catalog-server";
import { WMS_MEASUREMENTS, wmsMeasurement } from "@/lib/wms-measurements";
import "@/components/marketing/catalog/Catalog.css";
import "@/components/marketing/catalog/pdp/pdp.css";

type Search = { type?: string; compare?: string };

const STATION = "/products/weather-monitoring-station";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Search> }): Promise<Metadata> {
  const { type } = await searchParams;
  const active = wmsMeasurement(type) ?? WMS_MEASUREMENTS[0];
  return {
    title: `${active.name} sensors`,
    description: active.measures,
    alternates: { canonical: sensorDisciplineHref(active.id) },
  };
}

/** Sensor cards for one weather-station measurement (?type=pyranometer, …). */
export default async function SensorsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const active = wmsMeasurement(query.type) ?? WMS_MEASUREMENTS[0];
  const category = await getCatalogCategory("weather-monitoring-station");
  const all = (category?.products ?? []).filter((product) => product.published);
  const products = all.filter((product) => product.subDiscipline === active.id);
  const compare = (query.compare ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter((item, index, list) => item && products.some((p) => p.slug === item) && list.indexOf(item) === index)
    .slice(0, 3);

  return (
    <>
      <CategoryHeader
        crumbs={[
          { label: "Products", href: "/products" },
          { label: "Weather station", href: STATION },
          { label: active.name, href: sensorDisciplineHref(active.id) },
        ]}
        kicker="Weather station sensors"
        title={active.name}
        summary={active.measures}
      >
        <p className="wms-uses sensors-uses" aria-label={`Used for: ${active.uses.join(", ")}`}>
          <em aria-hidden>Used for</em>
          {active.uses.map((use) => (
            <i key={use} aria-hidden>
              {use}
            </i>
          ))}
        </p>
        <p className="wms-disc__onsite sensors-onsite">
          <strong>On site</strong>
          {active.onSite}
        </p>
      </CategoryHeader>

      <nav className="site-shell sensors-tabs" aria-label="Measurements">
        {WMS_MEASUREMENTS.map((item) => {
          const count = all.filter((product) => product.subDiscipline === item.id).length;
          const current = item.id === active.id;
          return (
            <Link
              key={item.id}
              href={sensorDisciplineHref(item.id)}
              className={current ? "sensors-tab is-current" : "sensors-tab"}
              aria-current={current ? "page" : undefined}
            >
              {item.label}
              <span>{count}</span>
            </Link>
          );
        })}
      </nav>

      <section className="site-shell pb-16" aria-label={`${active.name} sensors`}>
        {products.length === 0 ? (
          <div className="catalog-empty-state">
            <p className="catalog-empty-state__title">{active.name} sensors are on their way</p>
            <p className="catalog-empty-state__body">
              We&apos;re adding this range to the catalog. Tell us about your site and we&apos;ll recommend a sensor
              in the meantime.
            </p>
            <Link
              href={`/contact?topic=datasheet&product=${encodeURIComponent(active.name)}`}
              className="catalog-empty-state__reset"
            >
              Ask about {active.label}
            </Link>
          </div>
        ) : (
          <SensorCards products={products} />
        )}
        {products.length > 1 ? <SensorMatrix products={products} compare={compare} /> : null}
        <p className="sensors-back">
          <Link href={STATION}>← Back to the weather station</Link>
        </p>
      </section>
    </>
  );
}

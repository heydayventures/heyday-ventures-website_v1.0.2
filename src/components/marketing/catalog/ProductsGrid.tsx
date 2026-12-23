"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { ScrollRow } from "@/components/ScrollRow";
import { AddToBomButton } from "./AddToBomButton";
import { BayArt, type Silhouette } from "./ProductArt";
import type { ProductImage } from "@/lib/product-images";

export type GridFilter = "all" | "weather" | "dataloggers" | "software" | "instruments";

export type GridItem = {
  slug: string;
  href: string;
  name: string;
  sku: string;
  manufacturer: string;
  group: Exclude<GridFilter, "all">;
  groupLabel: string;
  /** Weather sensors only: measurement id and label (pyranometer, rain, …). */
  measure?: { id: string; label: string };
  summary: string;
  specs: { label: string; value: string }[];
  badges: string[];
  image: ProductImage | null;
  drawing: Silhouette;
};

const FILTERS: { id: GridFilter; label: string }[] = [
  { id: "all", label: "All products" },
  { id: "weather", label: "Weather monitoring sensors" },
  { id: "dataloggers", label: "Dataloggers" },
  { id: "software", label: "Software" },
  { id: "instruments", label: "PV analyzer & sky imager" },
];

/**
 * Every product as a card, filterable by group (and by measurement for weather
 * sensors) and by text. All cards are in the server HTML so search engines see
 * every product; filters only hide cards. The active filter is kept in the URL
 * (?filter=weather&measure=rain) so a filtered view can be shared.
 */
export function ProductsGrid({
  items,
  initialFilter,
  initialMeasure,
}: {
  items: GridItem[];
  initialFilter: GridFilter;
  initialMeasure: string | null;
}) {
  const [filter, setFilter] = useState<GridFilter>(initialFilter);
  const [measure, setMeasure] = useState<string | null>(initialMeasure);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("category");
    if (filter === "all") url.searchParams.delete("filter");
    else url.searchParams.set("filter", filter);
    if (filter === "weather" && measure) url.searchParams.set("measure", measure);
    else url.searchParams.delete("measure");
    window.history.replaceState(window.history.state, "", url);
  }, [filter, measure]);

  const counts = useMemo(() => {
    const out: Record<GridFilter, number> = { all: items.length, weather: 0, dataloggers: 0, software: 0, instruments: 0 };
    for (const item of items) out[item.group] += 1;
    return out;
  }, [items]);

  const measures = useMemo(() => {
    const seen = new Map<string, { id: string; label: string; count: number }>();
    for (const item of items) {
      if (!item.measure) continue;
      const entry = seen.get(item.measure.id) ?? { ...item.measure, count: 0 };
      entry.count += 1;
      seen.set(item.measure.id, entry);
    }
    return [...seen.values()];
  }, [items]);

  const needle = query.trim().toLowerCase();
  const visible = (item: GridItem) =>
    (filter === "all" || item.group === filter) &&
    (filter !== "weather" || !measure || item.measure?.id === measure) &&
    (!needle || `${item.name} ${item.sku} ${item.manufacturer} ${item.groupLabel} ${item.measure?.label ?? ""}`.toLowerCase().includes(needle));
  const shown = items.filter(visible).length;

  return (
    <div className="pg">
      <div className="pg-bar">
        <ScrollRow className="pg-filters" rowClassName="pg-filters-row" role="group" aria-label="Filter products">
          {FILTERS.filter((f) => f.id === "all" || counts[f.id] > 0).map((f) => (
            <button
              key={f.id}
              type="button"
              className="pg-filter"
              aria-pressed={filter === f.id}
              onClick={() => {
                setFilter(f.id);
                setMeasure(null);
              }}
            >
              {f.label}
            </button>
          ))}
        </ScrollRow>
        <label className="pg-search">
          <Search size={16} aria-hidden />
          <span className="sr-only">Filter by name, model or maker</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by name, model or maker"
            autoComplete="off"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear filter">
              <X size={14} />
            </button>
          ) : null}
        </label>
      </div>

      {filter === "weather" && measures.length > 1 ? (
        <ScrollRow className="pg-measures" role="group" aria-label="Filter weather sensors by measurement">
          <button type="button" aria-pressed={!measure} onClick={() => setMeasure(null)}>
            All measurements
          </button>
          {measures.map((m) => (
            <button key={m.id} type="button" aria-pressed={measure === m.id} onClick={() => setMeasure(m.id)}>
              {m.label}
            </button>
          ))}
        </ScrollRow>
      ) : null}

      {/* Read out after each filter change; product counts are not shown on screen. */}
      <p className="sr-only" role="status" aria-live="polite">
        {shown === items.length ? "Showing all products" : `Showing ${shown} matching products`}
      </p>

      <ul className="pg-grid">
        {items.map((item) => (
          <li key={item.slug} className="pg-card" hidden={!visible(item)}>
            <div className={item.image?.fit === "contain" || !item.image ? "pg-card__media is-contain" : "pg-card__media"}>
              {item.image ? (
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  width={item.image.width ?? 960}
                  height={item.image.height ?? 600}
                  sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"
                  style={item.image.position ? { objectPosition: item.image.position } : undefined}
                />
              ) : (
                <span className="pg-card__drawing" aria-hidden>
                  <BayArt kind={item.drawing} />
                </span>
              )}
            </div>
            <div className="pg-card__body">
              <p className="pg-card__kicker">
                {item.groupLabel}
                {item.measure ? ` · ${item.measure.label}` : ""}
              </p>
              <h3 className="pg-card__title">
                <Link href={item.href} className="pg-card__link">
                  {item.name}
                </Link>
              </h3>
              <p className="pg-card__maker">
                {item.manufacturer}
                {item.sku !== item.name ? ` · ${item.sku}` : ""}
              </p>
              <p className="pg-card__summary">{item.summary}</p>
              {item.specs.length > 0 ? (
                <dl className="pg-card__specs">
                  {item.specs.map((spec) => (
                    <div key={spec.label}>
                      <dt>{spec.label}</dt>
                      <dd>{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {item.badges.length > 0 ? (
                <ul className="pg-card__badges" aria-label="Standards and protocols">
                  {item.badges.map((badge) => (
                    <li key={badge}>{badge}</li>
                  ))}
                </ul>
              ) : null}
              <div className="pg-card__foot">
                <span className="pg-card__more" aria-hidden>
                  View details <ArrowRight size={14} />
                </span>
                <AddToBomButton productId={item.slug} sku={item.sku} name={item.name} />
              </div>
            </div>
          </li>
        ))}
      </ul>

      {shown === 0 ? (
        <div className="pg-empty">
          <p>No products match that filter.</p>
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setMeasure(null);
              setQuery("");
            }}
          >
            Show all products
          </button>
        </div>
      ) : null}
    </div>
  );
}

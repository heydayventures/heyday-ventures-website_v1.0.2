"use client";

import { useState } from "react";
import { findCatalogProduct } from "@/lib/catalog";
import { STATION_KITS, type StationKit } from "@/lib/station-kits";
import { useBom } from "./BomProvider";

/**
 * Add a whole kit to the quote list in one click. Defaults to the weather
 * station's kits; solution pages pass their own kits and copy.
 */
export function StationKits({
  kits: kitsProp,
  title = "Build a station",
  lead = "Start from a kit, or pick one sensor per tab above. Everything lands in one quote list.",
}: {
  kits?: readonly StationKit[];
  title?: string;
  lead?: string;
} = {}) {
  const { addKit, setOpen } = useBom();
  const [added, setAdded] = useState<string | null>(null);
  const kits = (kitsProp ?? STATION_KITS).filter((kit) => kit.ready);
  if (kits.length === 0) return null;

  return (
    <section className="station-kits" aria-labelledby="station-kits-title">
      <div className="station-kits__head">
        <h2 id="station-kits-title" className="pdp-h2">
          {title}
        </h2>
        <p className="pdp-lead">{lead}</p>
      </div>
      <ul className="station-kits__list">
        {kits.map((kit) => {
          const lines = kit.items
            .map((item) => {
              const product = findCatalogProduct(item.slug);
              return product ? { item, product } : null;
            })
            .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
          return (
            <li key={kit.id} className="station-kits__kit">
              <h3>{kit.title}</h3>
              <p>{kit.line}</p>
              <ul className="station-kits__items">
                {lines.map(({ item, product }) => (
                  <li key={item.slug}>
                    <span>
                      {item.quantity} × {product.name}
                    </span>
                    <em>{item.role}</em>
                  </li>
                ))}
              </ul>
              <div className="station-kits__actions">
                <button
                  type="button"
                  className="pdp-btn pdp-btn--primary"
                  onClick={() => {
                    addKit(
                      lines.map(({ item, product }) => ({
                        productId: product.slug,
                        sku: product.sku,
                        name: product.name,
                        quantity: item.quantity,
                      })),
                    );
                    setAdded(kit.id);
                  }}
                >
                  {added === kit.id ? "✓ Added to quote" : "Add kit to quote"}
                </button>
                {added === kit.id ? (
                  <button type="button" className="pdp-link-button" onClick={() => setOpen(true)}>
                    Review the list
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <span className="sr-only" role="status">
        {added ? "Kit added to your quote list." : ""}
      </span>
    </section>
  );
}

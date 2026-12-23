"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { catalogProductHref, type CatalogProduct } from "@/lib/catalog";
import { productImage } from "@/lib/product-images";
import { WmsIcon, type WmsIconKind } from "./WmsIcon";

/**
 * The sensors of one measurement as small product cards (photo, name, maker)
 * in a horizontal carousel. Arrows appear only when the strip overflows; it
 * also scrolls by touch, trackpad and keyboard (Tab through the cards).
 * Products without a photo show the measurement's line icon.
 */
export function ThumbRail({
  products,
  kind,
  label,
}: {
  products: CatalogProduct[];
  kind: WmsIconKind;
  label: string;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 2,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
    });
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure]);

  if (products.length === 0) return null;

  const page = (direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const overflows = !(edges.start && edges.end);

  return (
    <div className="wms-thumbs" data-start={edges.start || undefined} data-end={edges.end || undefined}>
      <ul ref={track} className="wms-thumbs__track" aria-label={`${label}: sensors`} onScroll={measure}>
        {products.map((product) => {
          const photo = productImage(product.slug);
          return (
            <li key={product.slug}>
              <Link href={catalogProductHref(product)} className="wms-thumb">
                <span className="wms-thumb__media">
                  <span className="wms-thumb__view" aria-hidden>
                    View
                    <ArrowUpRight size={12} />
                  </span>
                  {photo ? (
                    <Image src={photo.src} alt="" width={160} height={160} sizes="80px" />
                  ) : (
                    <span className="wms-thumb__icon">
                      <WmsIcon kind={kind} />
                    </span>
                  )}
                </span>
                <span className="wms-thumb__name">{product.name}</span>
                <span className="wms-thumb__maker">{product.manufacturer}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      {overflows ? (
        <>
          <button
            type="button"
            className="wms-thumbs__nav wms-thumbs__nav--prev"
            onClick={() => page(-1)}
            disabled={edges.start}
            tabIndex={-1}
            aria-label="Previous sensors"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            className="wms-thumbs__nav wms-thumbs__nav--next"
            onClick={() => page(1)}
            disabled={edges.end}
            tabIndex={-1}
            aria-label="More sensors"
          >
            <ChevronRight size={16} />
          </button>
        </>
      ) : null}
    </div>
  );
}

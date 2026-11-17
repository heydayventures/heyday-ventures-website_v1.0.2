"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { PRODUCTS, type Product } from "@/lib/products";
import { cn } from "@/lib/utils";
import "./HomeExploreMarquee.css";

const PRODUCT_IMAGES: Record<string, string> = {
  "weather-sensors":
    "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=70&w=800&auto=format&fit=crop",
  dataloggers:
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=70&w=800&auto=format&fit=crop",
  "pv-analyzer":
    "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?q=70&w=800&auto=format&fit=crop",
  "sky-insight":
    "https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=70&w=800&auto=format&fit=crop",
  "sun-scada":
    "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=70&w=800&auto=format&fit=crop",
  "energy-management-system":
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=70&w=800&auto=format&fit=crop",
  bess: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=70&w=800&auto=format&fit=crop",
  "central-monitoring-system":
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=70&w=800&auto=format&fit=crop",
  "mobile-apps":
    "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=70&w=800&auto=format&fit=crop",
};

const HOVER_SCALE = 1.22;
/** Breathing room between a nudged card and the viewport edge. */
const EDGE_PAD = 24;
/** Slivers below this ratio are ignored rather than dragged into view. */
const MIN_VISIBLE_RATIO = 0.3;
/** One loop half must outrun ultra-wide viewports, or the seam shows. */
const MIN_LOOP_CARDS = 8;
const SECONDS_PER_CARD = 6.5;
const CURSOR_GUARD = 12;

type Origin = "left" | "right" | "center";

function groupLabel(group: string) {
  if (group === "software") return "Software";
  if (group === "analytics") return "Analytics";
  return "Hardware";
}

function productImage(slug: string) {
  return (
    PRODUCT_IMAGES[slug] ??
    "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=70&w=800&auto=format&fit=crop"
  );
}

/**
 * Plans a hover: how far to slide the row so a clipped card is fully visible,
 * and which side it should grow from. Uses layout offsets rather than the
 * card's own rect so in-flight sibling shifts and zoom don't skew the maths.
 */
function planHover(
  card: HTMLElement,
  track: HTMLElement,
  viewport: HTMLElement,
  clientX: number | null,
) {
  const box = viewport.getBoundingClientRect();
  const width = Math.max(card.offsetWidth, 1);
  const left = track.getBoundingClientRect().left + card.offsetLeft;
  const right = left + width;
  const hiddenLeft = Math.max(0, box.left - left);
  const hiddenRight = Math.max(0, right - box.right);

  if ((width - hiddenLeft - hiddenRight) / width < MIN_VISIBLE_RATIO) {
    return { nudge: 0, origin: "center" as Origin, blocked: true };
  }

  let nudge = 0;
  if (hiddenLeft > 0) nudge = hiddenLeft + EDGE_PAD;
  else if (hiddenRight > 0) nudge = -(hiddenRight + EDGE_PAD);

  // Never slide the card out from under the pointer.
  if (clientX !== null) {
    if (nudge > 0) nudge = Math.min(nudge, clientX - CURSOR_GUARD - left);
    if (nudge < 0) nudge = Math.max(nudge, clientX + CURSOR_GUARD - right);
  }

  const leftSpace = left + nudge - box.left;
  const rightSpace = box.right - (right + nudge);
  if (leftSpace < -2 || rightSpace < -2) {
    return { nudge, origin: "center" as Origin, blocked: true };
  }

  const halfGrowth = (width * (HOVER_SCALE - 1)) / 2 + 4;
  let origin: Origin = "center";
  if (leftSpace < halfGrowth) origin = "left";
  else if (rightSpace < halfGrowth) origin = "right";
  return { nudge, origin, blocked: false };
}

function ExploreCard({
  product,
  clone,
  onEngage,
}: {
  product: Product;
  /** Loop duplicate — hidden from assistive tech and the tab order. */
  clone: boolean;
  onEngage: (card: HTMLElement, clientX: number | null) => void;
}) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="explore-marquee__card"
      data-origin="center"
      data-edge-blocked="false"
      aria-hidden={clone || undefined}
      tabIndex={clone ? -1 : undefined}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") onEngage(e.currentTarget, e.clientX);
      }}
      onFocus={(e) => onEngage(e.currentTarget, null)}
    >
      <div className="explore-marquee__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={productImage(product.slug)} alt="" loading="lazy" />
        <div className="explore-marquee__shade" aria-hidden />
      </div>
      <div className="explore-marquee__body">
        <p className="explore-marquee__eyebrow">
          {groupLabel(product.group ?? "")}
        </p>
        <p className="explore-marquee__title">{product.shortTitle}</p>
        <div className="explore-marquee__detail">
          <div>
            <div className="explore-marquee__actions">
              <span className="explore-marquee__cta">Explore</span>
              <span className="explore-marquee__plus" aria-hidden>
                +
              </span>
            </div>
            <p className="explore-marquee__blurb">{product.blurb}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}

function MarqueeRow({
  products,
  direction,
  label,
  paused,
}: {
  products: Product[];
  direction: "ltr" | "rtl";
  label: string;
  paused: boolean;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const nudgeRef = useRef(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  // Manual browse shows each product once; autoplay loops two identical halves.
  const loopHalf = useMemo(() => {
    if (products.length === 0) return [];
    const repeats = Math.ceil(MIN_LOOP_CARDS / products.length);
    return Array.from({ length: repeats }, () => products).flat();
  }, [products]);
  const items = paused ? products : [...loopHalf, ...loopHalf];

  const setNudge = useCallback((px: number) => {
    nudgeRef.current = px;
    railRef.current?.style.setProperty("--em-nudge", `${px}px`);
  }, []);

  const engage = useCallback(
    (card: HTMLElement, clientX: number | null) => {
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!viewport || !track) return;
      const plan = planHover(card, track, viewport, clientX);
      card.dataset.origin = plan.origin;
      card.dataset.edgeBlocked = plan.blocked ? "true" : "false";
      if (plan.blocked || plan.nudge === 0) return;
      if (paused) {
        viewport.scrollBy({ left: -plan.nudge, behavior: "smooth" });
      } else {
        setNudge(nudgeRef.current + plan.nudge);
      }
    },
    [paused, setNudge],
  );

  const release = useCallback(() => {
    if (nudgeRef.current !== 0) setNudge(0);
  }, [setNudge]);

  useEffect(() => {
    if (paused) setNudge(0);
  }, [paused, setNudge]);

  const syncNav = useCallback(() => {
    const el = viewportRef.current;
    if (!el || !paused) {
      setCanPrev(false);
      setCanNext(false);
      return;
    }
    const max = Math.max(el.scrollWidth - el.clientWidth, 0);
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < max - 4);
  }, [paused]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    syncNav();
    el.addEventListener("scroll", syncNav, { passive: true });
    const ro = new ResizeObserver(syncNav);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", syncNav);
      ro.disconnect();
    };
  }, [syncNav, items.length]);

  useEffect(() => {
    if (!paused && viewportRef.current) {
      viewportRef.current.scrollLeft = 0;
    }
    syncNav();
  }, [paused, syncNav]);

  const scrollByCard = (dir: -1 | 1) => {
    const el = viewportRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".explore-marquee__card");
    const amount = card ? card.offsetWidth + 16 : el.clientWidth * 0.7;
    el.scrollBy({ left: dir * amount, behavior: "smooth" });
  };

  return (
    <div
      className={cn(
        "explore-marquee",
        direction === "ltr" ? "explore-marquee--ltr" : "explore-marquee--rtl",
        paused && "explore-marquee--paused",
      )}
    >
      {paused ? (
        <>
          <div className="explore-marquee__nav explore-marquee__nav--prev">
            <button
              type="button"
              aria-label={`Previous ${label}`}
              disabled={!canPrev}
              onClick={() => scrollByCard(-1)}
              className="explore-marquee__nav-btn neu-pressable neu-raised"
            >
              <ChevronLeft size={20} />
            </button>
          </div>
          <div className="explore-marquee__nav explore-marquee__nav--next">
            <button
              type="button"
              aria-label={`Next ${label}`}
              disabled={!canNext}
              onClick={() => scrollByCard(1)}
              className="explore-marquee__nav-btn neu-pressable neu-raised"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </>
      ) : null}

      <div
        ref={viewportRef}
        className="explore-marquee__viewport"
        role="region"
        aria-label={label}
        onPointerLeave={release}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            release();
          }
        }}
      >
        <div ref={railRef} className="explore-marquee__rail">
          <div
            ref={trackRef}
            className="explore-marquee__track"
            style={
              {
                "--em-loop-duration": `${loopHalf.length * SECONDS_PER_CARD}s`,
              } as CSSProperties
            }
          >
            {items.map((product, index) => (
              <ExploreCard
                key={`${product.slug}-${index}-${paused ? "m" : "a"}`}
                product={product}
                clone={!paused && index >= products.length}
                onEngage={engage}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HomeContinueExploring() {
  const [paused, setPaused] = useState(false);
  const stackRef = useRef<HTMLDivElement>(null);

  // Written straight to the DOM — pausing offscreen shouldn't re-render the rows.
  useEffect(() => {
    const el = stackRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        el.dataset.offscreen = entry?.isIntersecting ? "false" : "true";
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hardware = PRODUCTS.filter(
    (p) => p.group === "hardware" || p.group === "analytics",
  );
  const software = PRODUCTS.filter((p) => p.group === "software");

  const rowOne =
    hardware.length >= 3 ? hardware : [...hardware, ...software].slice(0, 6);
  const rowTwo =
    software.length >= 3 ? software : [...software, ...hardware].slice(0, 6);

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-end justify-between gap-4 px-1">
        <div>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Continue exploring
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-text sm:text-3xl">
            Hardware, analytics & software
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            className="neu-pressable neu-raised inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold text-text"
            aria-pressed={paused}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
            {paused ? "Auto scroll" : "Stop scroll"}
          </button>
          <Link
            href="/products"
            className="shrink-0 text-sm font-semibold text-text-muted transition-colors hover:text-accent"
          >
            See all →
          </Link>
        </div>
      </div>

      <div
        ref={stackRef}
        className="explore-marquee__stack mt-2 overflow-visible"
        data-offscreen="true"
      >
        <MarqueeRow
          products={rowOne}
          direction="ltr"
          label="Hardware and analytics"
          paused={paused}
        />
        <MarqueeRow
          products={rowTwo}
          direction="rtl"
          label="Software platforms"
          paused={paused}
        />
      </div>
    </div>
  );
}

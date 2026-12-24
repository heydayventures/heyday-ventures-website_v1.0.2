"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type FocusEvent as ReactFocusEvent,
} from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import "./NeuCarousel.css";

type EdgeOrigin = "left" | "center" | "right";

const HOVER_SCALE = 1.32;
/** Breathing room between a card scrolled into view and the rail edge. */
const EDGE_PAD = 20;
/** Slivers below this ratio are ignored rather than scrolled into view. */
const MIN_VISIBLE_RATIO = 0.3;
const CURSOR_GUARD = 12;
/** Quiet period after the last scroll event before hover may expand again. */
const SCROLL_SETTLE_MS = 140;
const ITEM_SELECTOR = "[data-carousel-item]";

/**
 * Plans a hover: how far to scroll so a clipped card is fully visible, and
 * which side it should grow from. Uses layout offsets rather than the card's
 * own rect so in-flight sibling shifts and zoom don't skew the maths.
 */
function planHover(
  card: HTMLElement,
  scroller: HTMLElement,
  clientX: number | null,
  allowScroll: boolean,
) {
  const box = scroller.getBoundingClientRect();
  const width = Math.max(card.offsetWidth, 1);
  const left = box.left + card.offsetLeft - scroller.scrollLeft;
  const right = left + width;
  const hiddenLeft = Math.max(0, box.left - left);
  const hiddenRight = Math.max(0, right - box.right);

  if ((width - hiddenLeft - hiddenRight) / width < MIN_VISIBLE_RATIO) {
    return { scroll: 0, origin: "center" as EdgeOrigin, blocked: true };
  }

  let nudge = 0;
  if (allowScroll) {
    if (hiddenLeft > 0) nudge = hiddenLeft + EDGE_PAD;
    else if (hiddenRight > 0) nudge = -(hiddenRight + EDGE_PAD);

    // Never slide the card out from under the pointer.
    if (clientX !== null) {
      if (nudge > 0) nudge = Math.min(nudge, clientX - CURSOR_GUARD - left);
      if (nudge < 0) nudge = Math.max(nudge, clientX + CURSOR_GUARD - right);
    }

    // Can't scroll past either end of the rail.
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    const target = Math.min(Math.max(scroller.scrollLeft - nudge, 0), maxScroll);
    nudge = scroller.scrollLeft - target;
  }

  const leftSpace = left + nudge - box.left;
  const rightSpace = box.right - (right + nudge);
  if (leftSpace < -2 || rightSpace < -2) {
    return { scroll: -nudge, origin: "center" as EdgeOrigin, blocked: true };
  }

  const halfGrowth = (width * (HOVER_SCALE - 1)) / 2 + 4;
  let origin: EdgeOrigin = "center";
  if (leftSpace < halfGrowth) origin = "left";
  else if (rightSpace < halfGrowth) origin = "right";
  return { scroll: -nudge, origin, blocked: false };
}

function applyPlan(card: HTMLElement, origin: EdgeOrigin, blocked: boolean) {
  card.dataset.origin = origin;
  card.dataset.edgeBlocked = blocked ? "true" : "false";
}

export function NeuCarousel({
  children,
  className,
  label = "Carousel",
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const engagedRef = useRef<HTMLElement | null>(null);
  const settleRef = useRef<number | undefined>(undefined);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startScroll: number;
    moved: boolean;
  } | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [dragging, setDragging] = useState(false);

  const sync = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = Math.max(el.scrollWidth - el.clientWidth, 0);
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < max - 4);
  }, []);

  const engage = useCallback(
    (card: HTMLElement, clientX: number | null) => {
      const el = scrollerRef.current;
      if (!el) return;
      engagedRef.current = card;
      const plan = planHover(card, el, clientX, true);
      applyPlan(card, plan.origin, plan.blocked);
      if (Math.abs(plan.scroll) > 1) {
        el.scrollBy({ left: plan.scroll, behavior: "smooth" });
      }
    },
    [],
  );

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    // Scrolling moves cards under a still cursor: hold expansion until the
    // rail settles, then re-plan whichever card ended up hovered.
    const onScroll = () => {
      sync();
      el.dataset.scrolling = "true";
      window.clearTimeout(settleRef.current);
      settleRef.current = window.setTimeout(() => {
        delete el.dataset.scrolling;
        const hovered = el.querySelector<HTMLElement>(`${ITEM_SELECTOR}:hover`);
        if (hovered) {
          const plan = planHover(hovered, el, null, false);
          applyPlan(hovered, plan.origin, plan.blocked);
        }
      }, SCROLL_SETTLE_MS);
    };

    sync();
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      window.clearTimeout(settleRef.current);
    };
  }, [sync, children]);

  const scrollByCard = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(ITEM_SELECTOR);
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = card ? card.offsetWidth + gap : el.clientWidth * 0.75;
    // Page by whole cards so the rail never rests on a half-clipped card.
    const perPage = Math.max(1, Math.floor((el.clientWidth - 48) / step));
    el.scrollBy({ left: dir * step * perPage, behavior: "smooth" });
  };

  const onPointerOver = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || dragRef.current?.active) return;
    const card = (e.target as HTMLElement).closest<HTMLElement>(ITEM_SELECTOR);
    if (!card || card === engagedRef.current) return;
    engage(card, e.clientX);
  };

  const onPointerLeave = () => {
    engagedRef.current = null;
  };

  const onFocus = (e: ReactFocusEvent<HTMLDivElement>) => {
    const card = (e.target as HTMLElement).closest<HTMLElement>(ITEM_SELECTOR);
    if (card) engage(card, null);
  };

  // Mouse-only drag: touch and pen keep native momentum scrolling.
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScroll: el.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const el = scrollerRef.current;
    if (!drag?.active || !el) return;
    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > 4) {
      drag.moved = true;
      setDragging(true);
      el.setPointerCapture?.(e.pointerId);
    }
    if (drag.moved) el.scrollLeft = drag.startScroll - dx;
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const el = scrollerRef.current;
    dragRef.current = null;
    if (!drag || !el) return;
    setDragging(false);
    try {
      el.releasePointerCapture?.(e.pointerId);
    } catch {
      // Capture may already be gone.
    }
    if (drag.moved) {
      const block = (ev: Event) => {
        ev.preventDefault();
        ev.stopPropagation();
      };
      el.addEventListener("click", block, { capture: true, once: true });
      window.setTimeout(() => el.removeEventListener("click", block, true), 0);
    }
  };

  return (
    <div
      className={cn("prime-rail", className)}
      data-dragging={dragging ? "true" : "false"}
      data-can-prev={canPrev ? "true" : "false"}
      data-can-next={canNext ? "true" : "false"}
    >
      <div className="prime-rail__nav prime-rail__nav--prev">
        <button
          type="button"
          aria-label={`Previous ${label}`}
          disabled={!canPrev}
          onClick={() => scrollByCard(-1)}
          className="prime-rail__nav-btn neu-pressable neu-raised ml-1"
        >
          <ChevronLeft size={20} />
        </button>
      </div>
      <div className="prime-rail__nav prime-rail__nav--next">
        <button
          type="button"
          aria-label={`Next ${label}`}
          disabled={!canNext}
          onClick={() => scrollByCard(1)}
          className="prime-rail__nav-btn neu-pressable neu-raised mr-1"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div
        ref={scrollerRef}
        role="region"
        aria-label={label}
        onPointerOver={onPointerOver}
        onPointerLeave={onPointerLeave}
        onFocus={onFocus}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="prime-rail__track"
      >
        {children}
      </div>
    </div>
  );
}

export function PrimeRailCard({
  id,
  href,
  image,
  title,
  eyebrow,
  meta,
  description,
  cta = "Explore",
  badge,
  credit,
}: {
  id: string;
  href: string;
  image: string;
  title: string;
  eyebrow?: string;
  meta?: string;
  description: string;
  cta?: string;
  badge?: string;
  /** Attribution for a third-party photo, shown on the image (plain text: the card is already a link). */
  credit?: string;
}) {
  return (
    <Link
      id={id}
      href={href}
      data-carousel-item
      data-origin="center"
      data-edge-blocked="false"
      draggable={false}
      className="prime-rail__card"
    >
      <div className="prime-rail__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="" loading="lazy" draggable={false} />
        <div className="prime-rail__shade" aria-hidden />
        {badge ? <span className="prime-rail__badge">{badge}</span> : null}
        {credit ? <span className="prime-rail__credit">{credit}</span> : null}
      </div>

      <div className="prime-rail__body">
        {eyebrow ? <p className="prime-rail__eyebrow">{eyebrow}</p> : null}
        <p className="prime-rail__title">{title}</p>

        <div className="prime-rail__detail">
          <div>
            {meta ? <p className="prime-rail__meta">{meta}</p> : null}
            <div className="prime-rail__actions">
              <span className="prime-rail__cta">{cta}</span>
              <span className="prime-rail__plus" aria-hidden>
                +
              </span>
            </div>
            <p className="prime-rail__blurb">{description}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}

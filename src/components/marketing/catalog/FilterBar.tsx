"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { BomToggle } from "./BomToggle";
import { ActionSearchBar } from "./ui/ActionSearchBar";
import { LinkPending } from "./ui/LinkPending";
import { useStuck } from "./useStuck";
import { CATEGORY_PAGE } from "@/lib/catalog";

export type CatalogFilters = {
  category?: string;
  oem?: string;
  origin?: string;
  protocol?: string;
};

type Panel = "oem" | "origin" | "protocol";

function hrefFor(current: CatalogFilters, patch: CatalogFilters) {
  const next = { ...current, ...patch };
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) {
    if (value && value !== "all") params.set(key, value);
  }
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

function Chip({
  href,
  pressed,
  children,
}: {
  href: string;
  pressed: boolean;
  children: ReactNode;
}) {
  return (
    <Link scroll={false} href={href} className="catalog-chip" aria-current={pressed ? "true" : undefined}>
      {children}
      <LinkPending />
    </Link>
  );
}

export function FilterBar({
  filters,
  categories,
  oems,
  protocols,
  resultCount,
  totalCount,
}: {
  filters: CatalogFilters;
  categories: { slug: string; title: string }[];
  oems: string[];
  protocols: string[];
  resultCount: number;
  totalCount: number;
}) {
  const reduce = useReducedMotion();
  const { sentinelRef, stuck } = useStuck(84);
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Panel | null>(null);
  const category = filters.category ?? "all";
  const oem = filters.oem ?? "all";
  const origin = filters.origin ?? "all";
  const protocol = filters.protocol ?? "all";

  useEffect(() => {
    setOpen(null);
  }, [category, oem, origin, protocol]);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(null);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(null);
    }
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const tabs = [{ slug: "all", title: "All" }, ...categories];
  const activeChips = [
    oem !== "all" ? { id: "oem", label: oem, href: hrefFor(filters, { oem: "all" }) } : null,
    origin !== "all"
      ? {
          id: "origin",
          label: origin === "in-house" ? "In-house" : "Partner",
          href: hrefFor(filters, { origin: "all" }),
        }
      : null,
    protocol !== "all"
      ? { id: "protocol", label: protocol, href: hrefFor(filters, { protocol: "all" }) }
      : null,
  ].filter((chip): chip is { id: string; label: string; href: string } => Boolean(chip));

  return (
    <>
    <div ref={sentinelRef} aria-hidden className="catalog-sticky-sentinel" />
    <div
      ref={rootRef}
      className={
        stuck
          ? "catalog-hub-filters catalog-hub-filters--sticky is-stuck"
          : "catalog-hub-filters catalog-hub-filters--sticky"
      }
    >
      <div className="catalog-hub-bar">
        <LayoutGroup id="catalog-category">
          <div className="catalog-hub-tabs" role="navigation" aria-label="Category">
            {tabs.map((tab) => {
              const on = category === tab.slug;
              return (
                <Link
                  key={tab.slug}
                  {...(CATEGORY_PAGE[tab.slug]
                    ? { href: CATEGORY_PAGE[tab.slug] }
                    : { href: hrefFor(filters, { category: tab.slug }), scroll: false })}
                  className="catalog-hub-tab"
                  aria-current={on ? "true" : undefined}
                >
                  {on && !reduce ? (
                    <motion.span
                      layoutId="catalog-category-pill"
                      aria-hidden
                      className="catalog-hub-tab__pill"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  ) : null}
                  <span className="catalog-hub-tab__label">{tab.title}</span>
                  <LinkPending />
                </Link>
              );
            })}
          </div>
        </LayoutGroup>
        <div className="catalog-hub-tools">
          <ActionSearchBar />
          <FilterMenu
            label="OEM"
            count={oem === "all" ? 0 : 1}
            open={open === "oem"}
            onToggle={() => setOpen(open === "oem" ? null : "oem")}
            clearHref={hrefFor(filters, { oem: "all" })}
          >
            <Chip href={hrefFor(filters, { oem: "all" })} pressed={oem === "all"}>
              All
            </Chip>
            {oems.map((item) => (
              <Chip key={item} href={hrefFor(filters, { oem: item })} pressed={oem === item}>
                {item}
              </Chip>
            ))}
          </FilterMenu>
          <FilterMenu
            label="Origin"
            count={origin === "all" ? 0 : 1}
            open={open === "origin"}
            onToggle={() => setOpen(open === "origin" ? null : "origin")}
            clearHref={hrefFor(filters, { origin: "all" })}
          >
            <Chip href={hrefFor(filters, { origin: "all" })} pressed={origin === "all"}>
              All
            </Chip>
            <Chip href={hrefFor(filters, { origin: "in-house" })} pressed={origin === "in-house"}>
              In-house
            </Chip>
            <Chip href={hrefFor(filters, { origin: "partner" })} pressed={origin === "partner"}>
              Partner
            </Chip>
          </FilterMenu>
          <FilterMenu
            label="Protocol"
            count={protocol === "all" ? 0 : 1}
            open={open === "protocol"}
            onToggle={() => setOpen(open === "protocol" ? null : "protocol")}
            clearHref={hrefFor(filters, { protocol: "all" })}
          >
            <Chip href={hrefFor(filters, { protocol: "all" })} pressed={protocol === "all"}>
              All
            </Chip>
            {protocols.map((item) => (
              <Chip key={item} href={hrefFor(filters, { protocol: item })} pressed={protocol === item}>
                {item}
              </Chip>
            ))}
          </FilterMenu>
          <BomToggle />
        </div>
      </div>
      <div className="catalog-hub-readout">
        <p className="catalog-hub-count" role="status" aria-live="polite">
          {resultCount === totalCount ? (
            <>
              <strong>{totalCount}</strong> products
            </>
          ) : (
            <>
              <strong>{resultCount}</strong> of {totalCount} products
            </>
          )}
        </p>
        {activeChips.length > 0 ? (
          <div className="catalog-hub-active">
            {activeChips.map((chip) => (
              <Link key={chip.id} scroll={false} href={chip.href} className="catalog-hub-active__chip">
                {chip.label}
                <span aria-hidden>×</span>
                <span className="sr-only">Remove {chip.label}</span>
                <LinkPending />
              </Link>
            ))}
            <Link
              scroll={false} href={hrefFor(filters, { oem: "all", origin: "all", protocol: "all" })}
              className="catalog-hub-reset"
            >
              Reset all
              <LinkPending />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
    </>
  );
}

function FilterMenu({
  label,
  count,
  open,
  onToggle,
  clearHref,
  children,
}: {
  label: string;
  count: number;
  open: boolean;
  onToggle: () => void;
  clearHref: string;
  children: ReactNode;
}) {
  const panelId = useId();
  return (
    <div className="catalog-hub-menu">
      <button
        type="button"
        className="catalog-hub-menu__trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        {label}
        {count > 0 ? <span className="catalog-hub-menu__count">{count}</span> : null}
        <span aria-hidden>▾</span>
      </button>
      {open ? (
        <div id={panelId} className="catalog-hub-menu__panel" role="group" aria-label={label}>
          <div>{children}</div>
          {count > 0 ? (
            <Link scroll={false} href={clearHref} className="catalog-hub-menu__clear">
              Clear
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

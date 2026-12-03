"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  LOOKING_FOR,
  filterByLookingFor,
  searchSite,
  type SearchHit,
} from "@/lib/site-search";
import { cn } from "@/lib/utils";

export function SiteSearch({ glass = false }: { glass?: boolean }) {
  const reduce = useReducedMotion();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [lookingFor, setLookingFor] = useState<string | null>(null);
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const typed = query.trim();
    if (typed) {
      const hits = searchSite(typed, 12);
      if (!lookingFor) return hits;
      const chipHits = new Set(filterByLookingFor(lookingFor).map((h) => h.href + h.title));
      return hits.filter((h) => chipHits.has(h.href + h.title));
    }
    if (lookingFor) return filterByLookingFor(lookingFor);
    return [];
  }, [query, lookingFor]);

  const showResults = query.trim().length > 0 || lookingFor !== null;

  useEffect(() => {
    if (!open) {
      delete document.documentElement.dataset.siteSearchOpen;
      return;
    }
    document.documentElement.dataset.siteSearchOpen = "true";
    window.dispatchEvent(new Event("heyday-site-search-open"));
    return () => {
      delete document.documentElement.dataset.siteSearchOpen;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (!showResults || results.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((i) => (i + 1) % results.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((i) => (i - 1 + results.length) % results.length);
      } else if (e.key === "Enter") {
        const hit = results[active];
        if (hit) {
          setOpen(false);
          window.location.assign(hit.href);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open, showResults, results, active]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setLookingFor(null);
      setActive(0);
    }
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query, lookingFor]);

  function toggleChip(id: string) {
    setLookingFor((current) => (current === id ? null : id));
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search site"
        className={cn(
          "neu-pressable header-search-btn inline-flex size-9 items-center justify-center rounded-full border-0",
          glass
            ? "neu-raised-dark text-white hover:text-white"
            : "neu-chrome text-text hover:text-accent",
        )}
      >
        <span className="header-search-icon" aria-hidden>
          <Search size={16} strokeWidth={2} />
        </span>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[80] flex items-start justify-center bg-black/40 px-4 pt-[min(12vh,6rem)] backdrop-blur-[3px]"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={inputId}
              initial={reduce ? false : { opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="neu-panel w-full max-w-[40rem] overflow-hidden rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 pt-5 sm:px-6 sm:pt-6">
                <div className="flex items-start justify-between gap-4">
                  <label
                    htmlFor={inputId}
                    className="font-display text-xl font-semibold tracking-tight text-text sm:text-2xl"
                  >
                    What are you looking for?
                  </label>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close search"
                    className="neu-sm neu-pressable mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-text-muted hover:text-text"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="relative mt-4">
                  <input
                    ref={inputRef}
                    id={inputId}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by products, pages, datasheets, and more."
                    className="w-full bg-transparent pb-3 pr-8 text-sm text-text outline-none placeholder:text-text-muted/80"
                  />
                  <Search
                    size={16}
                    className="pointer-events-none absolute right-0 top-0.5 text-accent"
                  />
                  <div className="h-px w-full bg-border" />
                </div>

                <div className="mt-5 pb-4">
                  <p className="text-sm font-semibold text-text">Looking for...</p>
                  <div className="mt-2.5 flex items-center gap-2 overflow-x-auto thin-scroll whitespace-nowrap pb-0.5">
                    {LOOKING_FOR.map((item) => {
                      const selected = lookingFor === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleChip(item.id)}
                          className={cn(
                            "shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-all sm:text-sm",
                            selected
                              ? "bg-accent text-white shadow-[5px_5px_12px_rgba(80,6,16,0.35),-3px_-3px_8px_rgba(255,90,110,0.18)]"
                              : "neu-sm text-text hover:text-accent",
                          )}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {showResults ? (
                <>
                  <div className="mx-5 h-px bg-border sm:mx-6" />
                  <ul className="thin-scroll max-h-[min(18rem,42vh)] overflow-y-auto px-3 py-2 sm:px-4">
                    {results.length === 0 ? (
                      <li className="px-2 py-8 text-center text-sm text-text-muted">
                        No matches
                        {query.trim() ? ` for “${query.trim()}”` : ""}.
                      </li>
                    ) : (
                      results.map((hit, index) => (
                        <ResultRow
                          key={`${hit.href}-${hit.title}`}
                          hit={hit}
                          active={index === active}
                          onHover={() => setActive(index)}
                          onNavigate={() => setOpen(false)}
                        />
                      ))
                    )}
                  </ul>
                  {results.length > 0 ? (
                    <div className="border-t border-border/70 px-5 py-3 sm:px-6">
                      <Link
                        href={
                          lookingFor === "datasheet" ? "/downloads" : "/products"
                        }
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                      >
                        {lookingFor === "datasheet"
                          ? "Go to downloads"
                          : "Browse all products"}
                        <ArrowRight size={12} />
                      </Link>
                    </div>
                  ) : null}
                </>
              ) : null}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function ResultRow({
  hit,
  active,
  onHover,
  onNavigate,
}: {
  hit: SearchHit;
  active: boolean;
  onHover: () => void;
  onNavigate: () => void;
}) {
  return (
    <li>
      <Link
        href={hit.href}
        onClick={onNavigate}
        onMouseEnter={onHover}
        className={cn(
          "flex items-start justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors",
          active ? "bg-accent/8" : "hover:bg-surface",
        )}
      >
        <div className="min-w-0">
          <p
            className={cn(
              "font-display text-sm font-semibold",
              active ? "text-accent" : "text-text",
            )}
          >
            {hit.title}
          </p>
          <p className="mt-0.5 line-clamp-1 text-xs text-text-muted">
            {hit.group} · {hit.description}
          </p>
        </div>
        <span className="mt-0.5 shrink-0 rounded-md border border-border px-2 py-0.5 type-kicker text-[10px] text-text-muted">
          {hit.tag}
        </span>
      </Link>
    </li>
  );
}

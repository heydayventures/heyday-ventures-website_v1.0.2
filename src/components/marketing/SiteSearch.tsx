"use client";

import { Fragment, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Boxes,
  CloudSun,
  CornerDownLeft,
  Cpu,
  FileText,
  LayoutDashboard,
  Mail,
  Package,
  Scale,
  Search,
  Wind,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { searchSite, type SearchHit } from "@/lib/site-search";
import { cn } from "@/lib/utils";
import "./SiteSearch.css";

/** Shown before anything is typed: the places most visitors are after. */
const JUMP_TO: { href: string; title: string; description: string; icon: ReactNode }[] = [
  {
    href: "/products/weather-monitoring-station",
    title: "Weather station",
    description: "Irradiance, rain, temperature, soiling",
    icon: <CloudSun size={18} />,
  },
  { href: "/products/dataloggers", title: "Dataloggers", description: "Heyday HS-DL range", icon: <Cpu size={18} /> },
  {
    href: "/products/software",
    title: "Software",
    description: "SUN-SCADA, SUN-CMS, SUN-EMS, mobile app",
    icon: <LayoutDashboard size={18} />,
  },
  {
    href: "/products/heysense",
    title: "Heysense sensors",
    description: "Heyday's in-house wind, rain, temperature and soiling sensors",
    icon: <Wind size={18} />,
  },
  {
    href: "/products/field-instruments",
    title: "PV analyzer & sky imager",
    description: "PV Analyzer, Solar Forecasting",
    icon: <Boxes size={18} />,
  },
  {
    href: "/knowledge",
    title: "Knowledge articles",
    description: "IEC 61724-1, performance ratio, soiling, Modbus",
    icon: <FileText size={18} />,
  },
  { href: "/contact", title: "Talk to sales", description: "Quotes, demos, site advice", icon: <Mail size={18} /> },
];

const GROUP_ORDER: SearchHit["group"][] = ["Products", "Datasheets", "Pages", "Legal"];

const GROUP_ICON: Record<SearchHit["group"], ReactNode> = {
  Products: <Package size={16} />,
  Datasheets: <FileText size={16} />,
  Pages: <LayoutDashboard size={16} />,
  Legal: <Scale size={16} />,
};

/** Wraps the typed words inside a title in <mark>. */
function Highlight({ text, query }: { text: string; query: string }) {
  const words = query
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (words.length === 0) return <>{text}</>;
  const parts = text.split(new RegExp(`(${words.join("|")})`, "gi"));
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? <mark key={index}>{part}</mark> : <Fragment key={index}>{part}</Fragment>,
      )}
    </>
  );
}

export function SiteSearch({ glass = false }: { glass?: boolean }) {
  const reduce = useReducedMotion();
  const router = useRouter();
  const inputId = useId();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const typed = query.trim();
  const showResults = typed.length > 0;

  const results = useMemo(() => {
    const hits = typed ? searchSite(typed, 14) : [];
    // Keep the list in display order (grouped) so arrow keys move top to bottom.
    return GROUP_ORDER.flatMap((group) => hits.filter((hit) => hit.group === group));
  }, [typed]);

  /** What the arrow keys move through: results, or the jump-to tiles. */
  const items = showResults ? results.map((hit) => hit.href) : JUMP_TO.map((item) => item.href);

  useEffect(() => {
    if (!open) {
      delete document.documentElement.dataset.siteSearchOpen;
      return;
    }
    document.documentElement.dataset.siteSearchOpen = "true";
    window.dispatchEvent(new Event("heyday-site-search-open"));
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      delete document.documentElement.dataset.siteSearchOpen;
      document.body.style.overflow = overflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    itemRefs.current[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      if (query) setQuery("");
      else setOpen(false);
      return;
    }
    if (items.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (i + 1) % items.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => (i - 1 + items.length) % items.length);
    } else if (event.key === "Enter" && event.target === inputRef.current) {
      const href = items[active];
      if (href) {
        event.preventDefault();
        go(href);
      }
    }
  }

  let rowIndex = -1;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search site"
        className={cn(
          "neu-pressable header-search-btn inline-flex size-9 items-center justify-center rounded-full border-0",
          glass ? "neu-raised-dark text-white hover:text-white" : "neu-chrome text-text hover:text-accent",
        )}
      >
        <span className="header-search-icon" aria-hidden>
          <Search size={16} strokeWidth={2} />
        </span>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="ss-overlay backdrop-blur-[6px]"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Search the site"
              className="ss-panel"
              initial={reduce ? false : { opacity: 0, y: -12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: -8, scale: 0.985 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={onKeyDown}
            >
              {/* Search field */}
              <div className="ss-field">
                <Search size={20} className="ss-field__icon" aria-hidden />
                <label htmlFor={inputId} className="sr-only">
                  Search products, pages and datasheets
                </label>
                <input
                  ref={inputRef}
                  id={inputId}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search sensors, software, datasheets…"
                  autoComplete="off"
                  spellCheck={false}
                  role="combobox"
                  aria-expanded={items.length > 0}
                  aria-controls={listId}
                  aria-activedescendant={items.length > 0 ? `${listId}-${active}` : undefined}
                  className="ss-field__input"
                />
                {query ? (
                  <button type="button" className="ss-field__clear" onClick={() => setQuery("")}>
                    Clear
                  </button>
                ) : null}
                <kbd className="ss-kbd ss-field__esc">Esc</kbd>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close search" className="ss-field__close">
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="ss-body thin-scroll" id={listId} role="listbox" aria-label="Search results">
                {!showResults ? (
                  <>
                    <p className="ss-section">Jump to</p>
                    <div className="ss-tiles">
                      {JUMP_TO.map((item, index) => (
                        <Link
                          key={item.href}
                          ref={(el) => {
                            itemRefs.current[index] = el;
                          }}
                          id={`${listId}-${index}`}
                          role="option"
                          aria-selected={index === active}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          onMouseEnter={() => setActive(index)}
                          className={cn("ss-tile", index === active && "is-active")}
                        >
                          <span className="ss-tile__icon" aria-hidden>
                            {item.icon}
                          </span>
                          <span className="ss-tile__text">
                            <strong>{item.title}</strong>
                            <span>{item.description}</span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </>
                ) : results.length === 0 ? (
                  <div className="ss-empty">
                    <p className="ss-empty__title">
                      No matches{typed ? <> for “{typed}”</> : null}
                    </p>
                    <p className="ss-empty__body">Try a model number like “SMP 10” or a word like “rain”, or ask us.</p>
                    <Link href="/contact" onClick={() => setOpen(false)} className="ss-empty__cta">
                      Ask our team <ArrowRight size={14} aria-hidden />
                    </Link>
                  </div>
                ) : (
                  GROUP_ORDER.map((group) => {
                    const hits = results.filter((hit) => hit.group === group);
                    if (hits.length === 0) return null;
                    return (
                      <div key={group} className="ss-group">
                        <p className="ss-section">
                          {group}
                          <span>{hits.length}</span>
                        </p>
                        <ul>
                          {hits.map((hit) => {
                            rowIndex += 1;
                            const index = rowIndex;
                            const isActive = index === active;
                            return (
                              <li key={`${hit.href}-${hit.title}`}>
                                <Link
                                  ref={(el) => {
                                    itemRefs.current[index] = el;
                                  }}
                                  id={`${listId}-${index}`}
                                  role="option"
                                  aria-selected={isActive}
                                  href={hit.href}
                                  onClick={() => setOpen(false)}
                                  onMouseEnter={() => setActive(index)}
                                  className={cn("ss-row", isActive && "is-active")}
                                >
                                  <span className="ss-row__icon" aria-hidden>
                                    {GROUP_ICON[hit.group]}
                                  </span>
                                  <span className="ss-row__text">
                                    <strong>
                                      <Highlight text={hit.title} query={typed} />
                                    </strong>
                                    <span>{hit.description}</span>
                                  </span>
                                  <span className="ss-row__tag">{hit.tag}</span>
                                  <CornerDownLeft size={15} className="ss-row__enter" aria-hidden />
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              <div className="ss-foot">
                <span className="ss-foot__keys" aria-hidden>
                  <kbd className="ss-kbd">↑</kbd>
                  <kbd className="ss-kbd">↓</kbd> to move
                  <kbd className="ss-kbd">↵</kbd> to open
                  <kbd className="ss-kbd">Esc</kbd> to close
                </span>
                <Link
                  href="/products"
                  onClick={() => setOpen(false)}
                  className="ss-foot__link"
                >
                  All products
                  <ArrowRight size={13} aria-hidden />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

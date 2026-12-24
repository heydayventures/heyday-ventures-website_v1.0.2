"use client";

import Link from "next/link";
import { articleHref, articlesOf } from "@/lib/articles";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, X, type LucideIcon } from "lucide-react";
import {
  COMPANY_MENU,
  INDUSTRIES,
  PRODUCT_MENU,
  SOLUTION_MENU,
  type NavLeaf,
  type ProductMenuSection,
} from "@/lib/site-nav";
import {
  COMPANY_GROUP_ICONS,
  COMPANY_ITEM_ICONS,
  PRODUCT_GROUP_ICONS,
  PRODUCT_ITEM_ICONS,
  SOLUTION_ICONS,
  navIcon,
} from "@/lib/nav-icons";
import "./HeaderMegaOverlay.css";

export type HeaderMenuId = "products" | "solutions" | "industries" | "company";

// "industries" is hidden from the header until those pages have content; its
// pane stays here so it can come back by adding the trigger to NeuNavbar.
const MENU_ORDER: readonly HeaderMenuId[] = [
  "products",
  "solutions",
  "industries",
  "company",
];

/** Title, intro and quick links for each menu; the mobile menu reuses them. */
export const MENU_COPY: Record<
  HeaderMenuId,
  { title: string; lede: string; links: { href: string; label: string }[] }
> = {
  products: {
    title: "Products",
    lede: "Field sensing, data logging, analytics and the software platforms that run solar and hybrid plants.",
    links: [
      { href: "/products", label: "All products & specs" },
      { href: "/contact", label: "Request a demo" },
    ],
  },
  solutions: {
    title: "Solutions",
    lede: "Engineered stacks for renewable plants, rural energy and industrial sites — delivered end to end.",
    links: [
      { href: "/solutions", label: "All solutions" },
      { href: "/contact", label: "Plan your stack" },
    ],
  },
  industries: {
    title: "Industries",
    lede: "Where our systems run, the teams that operate them and the products behind each deployment.",
    links: [
      { href: "/industries", label: "All industries" },
      { href: "/contact", label: "Talk to an engineer" },
    ],
  },
  company: {
    title: "Company",
    lede: "Solar sensing, SCADA and analytics from Noida — who we are and what we publish.",
    links: [{ href: "/contact", label: "Talk to an engineer" }],
  },
};

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function MenuGlyph({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="hm-icon neu-chrome" aria-hidden>
      <Icon size={18} strokeWidth={1.75} />
    </span>
  );
}

function InlineIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <Icon size={16} strokeWidth={1.75} className="hm-inline-icon" aria-hidden />
  );
}

function LinkGridPane({
  sections,
  groupIcons,
  itemIcons,
  showItemIcons = true,
  onNavigate,
  dense = false,
  reduce,
  activeId,
  onPreview,
}: {
  sections: readonly ProductMenuSection[];
  groupIcons: Record<string, LucideIcon>;
  itemIcons?: Record<string, LucideIcon>;
  /** Products and Company keep a bare inline icon. Solutions omit it. */
  showItemIcons?: boolean;
  onNavigate: () => void;
  dense?: boolean;
  reduce: boolean;
  activeId: string | null;
  onPreview: (leaf: NavLeaf | null) => void;
}) {
  return (
    <div className={dense ? "space-y-6" : "space-y-8"}>
      {sections.map((section) => (
        <section key={section.id} aria-labelledby={`hm-${section.id}`}>
          <p id={`hm-${section.id}`} className="hm-eyebrow">
            {section.eyebrow}
          </p>
          <div className="mt-4 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {section.groups.map((group) => (
              <div key={group.id}>
                <Link
                  href={group.href}
                  onClick={onNavigate}
                  className="hm-group-title group"
                >
                  <MenuGlyph icon={navIcon(groupIcons, group.id)} />
                  <span className="hm-group-title__text">{group.title}</span>
                  <ArrowUpRight size={16} aria-hidden className="hm-arrow" />
                </Link>
                <ul className={dense ? "mt-2 space-y-0.5" : "mt-3 space-y-1"}>
                  {group.items.map((item) => {
                    const hot = activeId === item.id;
                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          className={
                            dense
                              ? `hm-leaf hm-leaf--dense${hot && reduce ? " hm-leaf--hot" : ""}`
                              : `hm-leaf${hot && reduce ? " hm-leaf--hot" : ""}`
                          }
                          onMouseEnter={() => onPreview(item)}
                          onFocus={() => onPreview(item)}
                          onBlur={(event) => {
                            const next = event.relatedTarget;
                            const layout = event.currentTarget.closest(".hm-layout");
                            if (next instanceof Node && layout?.contains(next)) return;
                            onPreview(null);
                          }}
                        >
                          {hot && !reduce ? (
                            <motion.span
                              layoutId="mega-menu-item-pill"
                              className="hm-leaf__pill"
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 34,
                                mass: 0.6,
                              }}
                            />
                          ) : null}
                          <span className="hm-item-row">
                            {showItemIcons && itemIcons ? (
                              <InlineIcon icon={navIcon(itemIcons, item.id)} />
                            ) : null}
                            <span>
                              <span className="hm-leaf__label">
                                {item.label}
                                {item.tag ? (
                                  <span className="hm-tag">[{item.tag}]</span>
                                ) : null}
                              </span>
                              {item.hint ? (
                                <span className="hm-leaf__hint">{item.hint}</span>
                              ) : null}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function IndustriesPane({ onNavigate }: { onNavigate: () => void }) {
  return (
    <ul className="grid gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
      {INDUSTRIES.map((industry) => (
        <li key={industry.slug}>
          <Link
            href={`/industries/${industry.slug}`}
            onClick={onNavigate}
            className="hm-industry group"
          >
            <span className="hm-industry__media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={industry.image} alt="" decoding="async" />
            </span>
            <span className="hm-industry__title">
              <span className="hm-industry__name">{industry.label}</span>
              <ArrowUpRight size={16} aria-hidden className="hm-arrow" />
            </span>
            <span className="hm-leaf__hint">{industry.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The newest knowledge article, featured under the Company menu. */
const FEATURED_GUIDE = articlesOf("knowledge")[0];

function FeaturedResource({ onNavigate }: { onNavigate: () => void }) {
  if (!FEATURED_GUIDE) return null;
  return (
    <Link href={articleHref(FEATURED_GUIDE)} onClick={onNavigate} className="hm-feature">
      <span className="hm-eyebrow">Featured guide</span>
      <span className="hm-feature__title">{FEATURED_GUIDE.title}</span>
      <span className="hm-feature__cta">Read the guide</span>
    </Link>
  );
}

export function HeaderMegaOverlay({
  menu,
  onClose,
}: {
  menu: HeaderMenuId | null;
  onClose: () => void;
}) {
  const reduce = useReducedMotion() ?? false;
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const prevMenu = useRef<HeaderMenuId | null>(null);
  const direction = useRef(1);
  const [activeLeaf, setActiveLeaf] = useState<NavLeaf | null>(null);

  if (menu && menu !== prevMenu.current) {
    if (prevMenu.current) {
      direction.current =
        MENU_ORDER.indexOf(menu) >= MENU_ORDER.indexOf(prevMenu.current) ? 1 : -1;
    }
    prevMenu.current = menu;
  }
  if (!menu) prevMenu.current = null;

  // Warm the industry photos for the mega menu, but never during page load:
  // after the page is idle (or as soon as a menu opens), so they don't compete
  // with the hero and first paint.
  const warmed = useRef(false);
  const warmIndustryImages = useCallback(() => {
    if (warmed.current) return;
    warmed.current = true;
    for (const industry of INDUSTRIES) {
      const img = new Image();
      img.decoding = "async";
      img.src = industry.image;
    }
  }, []);

  useEffect(() => {
    if (menu) warmIndustryImages();
  }, [menu, warmIndustryImages]);

  useEffect(() => {
    let timer = 0;
    let idle = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(warmIndustryImages, { timeout: 4000 });
        else warmIndustryImages();
      }, 4000);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      window.clearTimeout(timer);
      if (idle && "cancelIdleCallback" in window) window.cancelIdleCallback(idle);
    };
  }, [warmIndustryImages]);

  useEffect(() => {
    setActiveLeaf(null);
  }, [menu]);

  useEffect(() => {
    if (!menu) {
      wasOpen.current = false;
      return;
    }
    if (wasOpen.current) return;
    wasOpen.current = true;
    const frame = requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLButtonElement>(".hm-close")?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [menu]);

  const menuOpen = menu !== null;

  useEffect(() => {
    if (!menuOpen) return;
    const measure = () => {
      const header = document.querySelector("header");
      const bottom = header?.getBoundingClientRect().bottom ?? 84;
      document.documentElement.style.setProperty(
        "--hm-anchor",
        `${Math.round(bottom)}px`,
      );
    };
    measure();
    const frame = requestAnimationFrame(measure);
    const header = document.querySelector("header");
    header?.addEventListener("transitionend", measure);
    window.addEventListener("resize", measure);

    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    const gutter = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (gutter > 0) root.style.paddingRight = `${gutter}px`;

    return () => {
      cancelAnimationFrame(frame);
      header?.removeEventListener("transitionend", measure);
      window.removeEventListener("resize", measure);
      root.style.overflow = prevOverflow;
      root.style.paddingRight = "";
      document.documentElement.style.removeProperty("--hm-anchor");
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menu) return;
    const trigger = document.querySelector<HTMLButtonElement>(
      `[data-mega-trigger="${menu}"]`,
    );
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        trigger?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => !el.hasAttribute("disabled") && el.tabIndex !== -1,
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu, onClose]);

  const copy = menu ? MENU_COPY[menu] : null;
  const showSnapshot = Boolean(activeLeaf?.specs?.length);

  return (
    <AnimatePresence>
      {menu && copy ? (
        <motion.div
          key="header-mega"
          className="hm-overlay"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
        >
          <div
            ref={panelRef}
            id="header-mega"
            role="dialog"
            aria-modal="true"
            aria-label={`${copy.title} menu`}
            className="hm-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="hm-drawer__body thin-scroll">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={menu}
                  className="hm-layout"
                  onMouseLeave={() => setActiveLeaf(null)}
                  initial={
                    reduce ? false : { opacity: 0, x: direction.current * 8 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    reduce
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction.current * -8 }
                  }
                  transition={{
                    duration: reduce ? 0.12 : 0.28,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <aside className="hm-aside">
                    <div className="hm-aside__sticky">
                      <div className="hm-aside__head">
                        <h2 className="hm-title" id={`hm-title-${menu}`}>
                          {copy.title}
                        </h2>
                        <button
                          type="button"
                          onClick={onClose}
                          aria-label={`Close ${copy.title.toLowerCase()} menu`}
                          className="hm-close neu-pressable neu-raised"
                        >
                          <X size={18} />
                        </button>
                      </div>
                      <AnimatePresence mode="wait" initial={false}>
                        {showSnapshot && activeLeaf ? (
                          <motion.div
                            key={activeLeaf.id}
                            className="hm-snapshot"
                            initial={reduce ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={reduce ? undefined : { opacity: 0 }}
                            transition={{ duration: reduce ? 0 : 0.16 }}
                          >
                            <p className="hm-eyebrow">Technical snapshot</p>
                            <p className="hm-snapshot__title">{activeLeaf.label}</p>
                            <ul className="hm-specs">
                              {activeLeaf.specs?.map((spec) => (
                                <li key={spec}>{spec}</li>
                              ))}
                            </ul>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="rail-default"
                            initial={reduce ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={reduce ? undefined : { opacity: 0 }}
                            transition={{ duration: reduce ? 0 : 0.16 }}
                          >
                            <p className="mt-3 text-sm leading-relaxed text-text-muted">
                              {copy.lede}
                            </p>
                            <ul className="mt-5 space-y-3">
                              {copy.links.map((link) => (
                                <li key={link.href + link.label}>
                                  <Link
                                    href={link.href}
                                    onClick={onClose}
                                    className="hm-quick"
                                  >
                                    <span>{link.label}</span>
                                    <span className="hm-quick__arrow" aria-hidden>
                                      →
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                            {menu === "company" ? (
                              <FeaturedResource onNavigate={onClose} />
                            ) : null}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </aside>

                  <div className="hm-main">
                    <LayoutGroup id="mega-menu">
                      {menu === "products" ? (
                        <LinkGridPane
                          sections={PRODUCT_MENU}
                          groupIcons={PRODUCT_GROUP_ICONS}
                          itemIcons={PRODUCT_ITEM_ICONS}
                          onNavigate={onClose}
                          reduce={reduce}
                          activeId={activeLeaf?.id ?? null}
                          onPreview={setActiveLeaf}
                        />
                      ) : null}
                      {menu === "solutions" ? (
                        <LinkGridPane
                          sections={SOLUTION_MENU}
                          groupIcons={SOLUTION_ICONS}
                          showItemIcons={false}
                          onNavigate={onClose}
                          dense
                          reduce={reduce}
                          activeId={activeLeaf?.id ?? null}
                          onPreview={setActiveLeaf}
                        />
                      ) : null}
                      {menu === "industries" ? (
                        <IndustriesPane onNavigate={onClose} />
                      ) : null}
                      {menu === "company" ? (
                        <LinkGridPane
                          sections={COMPANY_MENU}
                          groupIcons={COMPANY_GROUP_ICONS}
                          itemIcons={COMPANY_ITEM_ICONS}
                          onNavigate={onClose}
                          reduce={reduce}
                          activeId={activeLeaf?.id ?? null}
                          onPreview={setActiveLeaf}
                        />
                      ) : null}
                    </LayoutGroup>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

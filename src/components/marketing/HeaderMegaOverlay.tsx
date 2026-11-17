"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronRight, X } from "lucide-react";
import {
  COMPANY_MENU,
  INDUSTRIES,
  PRODUCT_MENU,
  SOLUTIONS,
} from "@/lib/site-nav";
import "./HeaderMegaOverlay.css";

export type HeaderMenuId = "products" | "solutions" | "industries" | "company";

const MENU_COPY: Record<
  HeaderMenuId,
  { title: string; lede: string; links: { href: string; label: string }[] }
> = {
  products: {
    title: "Products",
    lede: "Field sensing, data logging, analytics and the software platforms that run solar and hybrid plants.",
    links: [
      { href: "/products", label: "All products & specs" },
      { href: "/downloads", label: "Datasheets & downloads" },
      { href: "/contact", label: "Request a demo" },
    ],
  },
  solutions: {
    title: "Solutions",
    lede: "Engineered stacks for renewable plants, rural energy, water and industrial sites — delivered end to end.",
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
    lede: "Our technology. Your success. The people, principles and partnerships behind Heyday Ventures.",
    links: [
      { href: "/about", label: "About us" },
      { href: "/careers", label: "Careers" },
      { href: "/contact", label: "Contact us" },
    ],
  },
};

function CompanyPane({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="space-y-10">
      <section aria-labelledby="hm-company-about">
        <p id="hm-company-about" className="hm-eyebrow">
          About us
        </p>
        <p className="hm-statement mt-4">{COMPANY_MENU.statement}</p>
        <Link href="/about" onClick={onNavigate} className="hm-quick mt-5">
          Read our story
        </Link>
      </section>

      <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-3">
        {COMPANY_MENU.pillars.map((pillar) => (
          <li key={pillar.id} className="hm-pillar">
            <p className="hm-pillar__title">{pillar.title}</p>
            <p className="hm-leaf__hint mt-2">{pillar.body}</p>
          </li>
        ))}
      </ul>

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {COMPANY_MENU.links.map((link) => (
          <li key={link.id}>
            <Link href={link.href} onClick={onNavigate} className="hm-sol-item group">
              <span className="flex items-center gap-1.5">
                <span className="hm-leaf__label">{link.label}</span>
                <ArrowUpRight size={15} aria-hidden className="hm-arrow" />
              </span>
              <span className="hm-leaf__hint">{link.hint}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProductsPane({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="space-y-10">
      {PRODUCT_MENU.map((section) => (
        <section key={section.id} aria-labelledby={`hm-${section.id}`}>
          <p id={`hm-${section.id}`} className="hm-eyebrow">
            {section.eyebrow}
          </p>
          <div className="mt-4 grid gap-x-8 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
            {section.groups.map((group) => (
              <div key={group.id}>
                <Link
                  href={group.href}
                  onClick={onNavigate}
                  className="hm-group-title group"
                >
                  {group.title}
                  <ArrowUpRight size={16} aria-hidden className="hm-arrow" />
                </Link>
                <ul className="mt-3 space-y-1">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        className="hm-leaf"
                      >
                        <span className="hm-leaf__label">{item.label}</span>
                        {item.hint ? (
                          <span className="hm-leaf__hint">{item.hint}</span>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function SolutionsPane({ onNavigate }: { onNavigate: () => void }) {
  const [activeSlug, setActiveSlug] = useState(SOLUTIONS[0]!.slug);
  const active = SOLUTIONS.find((s) => s.slug === activeSlug) ?? SOLUTIONS[0]!;

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(15rem,0.9fr)_1.3fr]">
      <ul className="hm-sol-list" role="tablist" aria-orientation="vertical">
        {SOLUTIONS.map((solution) => {
          const selected = solution.slug === active.slug;
          return (
            <li key={solution.slug} role="presentation">
              <button
                type="button"
                role="tab"
                id={`hm-tab-${solution.slug}`}
                aria-selected={selected}
                aria-controls="hm-sol-panel"
                onClick={() => setActiveSlug(solution.slug)}
                onMouseEnter={() => setActiveSlug(solution.slug)}
                onFocus={() => setActiveSlug(solution.slug)}
                className="hm-sol-tab"
              >
                <span className="min-w-0">
                  <span className="hm-sol-tab__label">{solution.label}</span>
                  <span className="hm-sol-tab__summary">{solution.summary}</span>
                </span>
                <ChevronRight size={17} aria-hidden className="shrink-0" />
              </button>
            </li>
          );
        })}
      </ul>

      <div
        id="hm-sol-panel"
        role="tabpanel"
        aria-labelledby={`hm-tab-${active.slug}`}
        className="hm-sol-panel"
      >
        <div key={active.slug} className="hm-sol-panel__inner">
          <Link
            href={`/solutions/${active.slug}`}
            onClick={onNavigate}
            className="hm-group-title group"
          >
            {active.label}
            <ArrowUpRight size={16} aria-hidden className="hm-arrow" />
          </Link>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-muted">
            {active.description}
          </p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {active.items.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/solutions/${active.slug}#${item.id}`}
                  onClick={onNavigate}
                  className="hm-sol-item"
                >
                  <span className="hm-leaf__label">{item.label}</span>
                  <span className="hm-leaf__hint">{item.body}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function IndustriesPane({ onNavigate }: { onNavigate: () => void }) {
  return (
    <ul className="grid gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
      {INDUSTRIES.map((industry) => (
        <li key={industry.slug}>
          <Link
            href={`/industries/${industry.slug}`}
            onClick={onNavigate}
            className="hm-industry group"
          >
            <span className="hm-industry__media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={industry.image} alt="" loading="lazy" decoding="async" />
            </span>
            <span className="hm-industry__title">
              {industry.label}
              <ArrowUpRight size={16} aria-hidden className="hm-arrow" />
            </span>
            <span className="hm-leaf__hint">{industry.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function HeaderMegaOverlay({
  menu,
  onClose,
}: {
  menu: HeaderMenuId | null;
  onClose: () => void;
}) {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    // Keep the layout from shifting when the scrollbar disappears.
    const gutter = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (gutter > 0) root.style.paddingRight = `${gutter}px`;
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prevOverflow;
      root.style.paddingRight = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menu, onClose]);

  return (
    <AnimatePresence>
      {menu ? (
        <motion.div
          key="header-mega"
          id="header-mega"
          role="region"
          aria-label={`${MENU_COPY[menu].title} menu`}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="hm-overlay"
        >
          <div className="hm-overlay__scroll thin-scroll">
            <motion.div
              key={menu}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto grid w-full max-w-[90rem] gap-8 px-[clamp(1rem,3vw,2.5rem)] pb-16 lg:grid-cols-[17rem_1fr] lg:gap-12"
            >
              <aside className="hm-aside">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="hm-title">{MENU_COPY[menu].title}</h2>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={`Close ${MENU_COPY[menu].title.toLowerCase()} menu`}
                    className="neu-pressable neu-raised inline-flex size-10 shrink-0 items-center justify-center rounded-full text-text-muted hover:text-accent"
                  >
                    <X size={18} />
                  </button>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-text-muted">
                  {MENU_COPY[menu].lede}
                </p>
                <ul className="mt-6 space-y-3">
                  {MENU_COPY[menu].links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link
                        href={link.href}
                        onClick={onClose}
                        className="hm-quick"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>

              <div className="min-w-0 lg:border-l lg:border-border lg:pl-12">
                {menu === "products" ? <ProductsPane onNavigate={onClose} /> : null}
                {menu === "solutions" ? <SolutionsPane onNavigate={onClose} /> : null}
                {menu === "industries" ? <IndustriesPane onNavigate={onClose} /> : null}
                {menu === "company" ? <CompanyPane onNavigate={onClose} /> : null}
              </div>
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

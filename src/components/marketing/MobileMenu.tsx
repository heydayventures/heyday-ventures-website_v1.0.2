"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Home, Mail, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  COMPANY_MENU,
  PRODUCT_MENU,
  SOLUTION_MENU,
  isCompanyPath,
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
import { MENU_COPY } from "@/components/marketing/HeaderMegaOverlay";
import "./MobileMenu.css";

type TabId = "products" | "solutions" | "company";

const TABS: readonly {
  id: TabId;
  sections: readonly ProductMenuSection[];
  groupIcons: Record<string, LucideIcon>;
  itemIcons?: Record<string, LucideIcon>;
}[] = [
  { id: "products", sections: PRODUCT_MENU, groupIcons: PRODUCT_GROUP_ICONS, itemIcons: PRODUCT_ITEM_ICONS },
  { id: "solutions", sections: SOLUTION_MENU, groupIcons: SOLUTION_ICONS },
  { id: "company", sections: COMPANY_MENU, groupIcons: COMPANY_GROUP_ICONS, itemIcons: COMPANY_ITEM_ICONS },
];

function tabFor(pathname: string): TabId {
  if (pathname.startsWith("/solutions")) return "solutions";
  if (isCompanyPath(pathname)) return "company";
  return "products";
}

/**
 * The phone / tablet menu, built like the desktop mega menu: a tab per menu
 * (Products, Solutions, Company) with a sliding pill, the menu's intro and
 * quick links, then its groups as cards (icon, title, arrow) with each link's
 * icon, name and one-line hint. Home and Contact us sit at the bottom.
 */
export function MobileMenu({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  const reduce = useReducedMotion() ?? false;
  const [tab, setTab] = useState<TabId>(() => tabFor(pathname));
  const [direction, setDirection] = useState(1);
  const active = TABS.find((item) => item.id === tab) ?? TABS[0];
  const copy = MENU_COPY[tab];
  const isCurrent = (href: string) => href.split("#")[0] === pathname;

  const choose = (next: TabId) => {
    if (next === tab) return;
    setDirection(TABS.findIndex((t) => t.id === next) > TABS.findIndex((t) => t.id === tab) ? 1 : -1);
    setTab(next);
  };

  return (
    <nav className="mm" aria-label="Main menu">
      <div className="mm-tabs neu-inset" role="tablist" aria-label="Menus">
        {TABS.map((item) => {
          const selected = item.id === tab;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`mm-tab-${item.id}`}
              aria-selected={selected}
              aria-controls="mm-panel"
              className={cn("mm-tab", selected && "is-active")}
              onClick={() => choose(item.id)}
            >
              {selected ? (
                <motion.span
                  layoutId="mm-tab-pill"
                  className="mm-tab__pill neu-raised"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                />
              ) : null}
              <span className="mm-tab__label">{MENU_COPY[item.id].title}</span>
            </button>
          );
        })}
      </div>

      <div className="mm-panel" id="mm-panel" role="tabpanel" aria-labelledby={`mm-tab-${tab}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={reduce ? false : { opacity: 0, x: direction * 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: direction * -16 }}
            transition={{ duration: reduce ? 0.1 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="mm-lede">{copy.lede}</p>
            <ul className="mm-quick">
              {copy.links.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} onClick={onNavigate} className="mm-quick__link">
                    {link.label}
                    <ArrowRight size={14} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>

            {active.sections.map((section) => (
              <section key={section.id} className="mm-section" aria-labelledby={`mm-${section.id}`}>
                <p id={`mm-${section.id}`} className="hm-eyebrow">
                  {section.eyebrow}
                </p>
                <div className="mm-groups">
                  {section.groups.map((group, index) => {
                    const GroupIcon = navIcon(active.groupIcons, group.id);
                    return (
                      <motion.div
                        key={group.id}
                        className="mm-group"
                        initial={reduce ? false : { opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : 0.08 + index * 0.06 }}
                      >
                        <Link href={group.href} onClick={onNavigate} className="mm-group__title">
                          <span className="hm-icon neu-chrome" aria-hidden>
                            <GroupIcon size={18} strokeWidth={1.75} />
                          </span>
                          <span className="mm-group__name">{group.title}</span>
                          <ArrowUpRight size={16} aria-hidden className="mm-group__arrow" />
                        </Link>
                        <ul className="mm-leaves">
                          {group.items.map((item) => {
                            const ItemIcon = active.itemIcons ? navIcon(active.itemIcons, item.id) : null;
                            const current = isCurrent(item.href);
                            return (
                              <li key={item.id}>
                                <Link
                                  href={item.href}
                                  onClick={onNavigate}
                                  className={cn("mm-leaf", current && "is-current")}
                                  aria-current={current ? "page" : undefined}
                                >
                                  {ItemIcon ? <ItemIcon size={16} strokeWidth={1.75} className="mm-leaf__icon" aria-hidden /> : null}
                                  <span className="mm-leaf__text">
                                    <span className="mm-leaf__label">
                                      {item.label}
                                      {item.tag ? <span className="hm-tag">[{item.tag}]</span> : null}
                                    </span>
                                    {item.hint ? <span className="mm-leaf__hint">{item.hint}</span> : null}
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </motion.div>
                    );
                  })}
                </div>
              </section>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mm-foot">
        <Link href="/" onClick={onNavigate} className={cn("mm-home neu-chrome", pathname === "/" && "is-current")}>
          <Home size={16} aria-hidden />
          Home
        </Link>
        <Link href="/contact" onClick={onNavigate} className="mm-contact neu-cta">
          <Mail size={16} aria-hidden />
          Contact us
        </Link>
      </div>
    </nav>
  );
}

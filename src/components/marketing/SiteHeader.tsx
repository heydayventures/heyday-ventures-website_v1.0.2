"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;
import { ChevronDown, Mail, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { PRODUCT_NAV, type ProductNavItem } from "@/lib/products";
import { INDUSTRIES, SOLUTIONS } from "@/lib/site-nav";
import { BrandLogo } from "@/components/marketing/BrandLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { SiteSearch } from "@/components/marketing/SiteSearch";
import { NeuNavbar } from "@/components/marketing/NeuNavbar";
import {
  HeaderMegaOverlay,
  type HeaderMenuId,
} from "@/components/marketing/HeaderMegaOverlay";

const MOBILE_NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "Company" },
  { href: "/contact", label: "Contact Us" },
] as const;

const MOBILE_SECTIONS = [
  {
    id: "solutions",
    label: "Solutions",
    allHref: "/solutions",
    links: SOLUTIONS.map((s) => ({ href: `/solutions/${s.slug}`, label: s.label })),
  },
  {
    id: "industries",
    label: "Industries",
    allHref: "/industries",
    links: INDUSTRIES.map((i) => ({ href: `/industries/${i.slug}`, label: i.label })),
  },
] as const;

function MobileProductBranch({
  item,
  expanded,
  onToggle,
  onNavigate,
}: {
  item: ProductNavItem;
  expanded: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  const hasChildren = Boolean(item.children?.length);

  if (!hasChildren && item.href) {
    return (
      <li>
        <Link
          href={item.href}
          className="block py-2 pl-3 text-sm text-text"
          onClick={onNavigate}
        >
          {item.label}
          {item.subtitle ? (
            <span className="mt-0.5 block text-xs text-text-muted">
              {item.subtitle}
            </span>
          ) : null}
        </Link>
      </li>
    );
  }

  return (
    <li>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="flex w-full items-center justify-between py-2 pl-3 text-left text-sm font-medium text-text"
      >
        <span>
          {item.label}
          {item.subtitle ? (
            <span className="mt-0.5 block text-xs font-normal text-text-muted">
              {item.subtitle}
            </span>
          ) : null}
        </span>
        <ChevronDown
          size={16}
          className={cn(
            "text-text-muted transition-transform duration-200",
            expanded && "rotate-180",
          )}
        />
      </button>
      {expanded && item.children ? (
        <ul className="mb-1 ml-3 border-l border-border pl-3">
          {item.children.map((child) => (
            <li key={child.id}>
              <Link
                href={child.href ?? "/products"}
                className="block py-2 text-sm text-text-muted"
                onClick={onNavigate}
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

/** Pages with a full-bleed hero — header stays transparent until scroll. */
function isBlendRoute(pathname: string) {
  return (
    pathname === "/" ||
    pathname === "/products" ||
    pathname.startsWith("/products/") ||
    pathname === "/about" ||
    pathname === "/solutions" ||
    pathname.startsWith("/solutions/") ||
    pathname === "/industries" ||
    pathname.startsWith("/industries/") ||
    pathname === "/careers" ||
    pathname === "/downloads" ||
    pathname === "/news" ||
    pathname === "/knowledge" ||
    pathname === "/blogs" ||
    pathname === "/contact" ||
    pathname === "/privacy" ||
    pathname === "/terms" ||
    pathname === "/cookies"
  );
}

export function SiteHeader({
  previewOffset = false,
}: {
  previewOffset?: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(true);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>("software");
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [overFooter, setOverFooter] = useState(false);
  /** Transitions stay off until the restored scroll position has been applied. */
  const [motionReady, setMotionReady] = useState(false);
  const [menu, setMenu] = useState<HeaderMenuId | null>(null);
  const [mobileSection, setMobileSection] = useState<string | null>(null);

  const closeMenu = useCallback(() => setMenu(null), []);
  const toggleMenu = useCallback(
    (id: HeaderMenuId) => setMenu((current) => (current === id ? null : id)),
    [],
  );
  const intentTimer = useRef<number | null>(null);
  const cancelMenuIntent = useCallback(() => {
    if (intentTimer.current !== null) {
      window.clearTimeout(intentTimer.current);
      intentTimer.current = null;
    }
  }, []);
  const intentMenu = useCallback(
    (id: HeaderMenuId) => {
      cancelMenuIntent();
      intentTimer.current = window.setTimeout(() => {
        intentTimer.current = null;
        setMenu(id);
      }, 120);
    },
    [cancelMenuIntent],
  );
  useEffect(() => cancelMenuIntent, [cancelMenuIntent]);

  // The desktop menus have no trigger below `lg`; don't strand one open.
  useEffect(() => {
    if (!menu) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (!mq.matches) setMenu(null);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [menu]);

  useIsoLayoutEffect(() => {
    let frame = 0;
    let boot = 0;
    const measure = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      // The home hero is one viewport tall; switch once the capsule clears it.
      setPastHero(y > window.innerHeight - 88);
      const footer = document.querySelector("footer");
      setOverFooter(footer ? footer.getBoundingClientRect().top < 72 : false);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    // Paint the corrected header once, then allow the capsule transition.
    boot = requestAnimationFrame(() => {
      boot = requestAnimationFrame(() => setMotionReady(true));
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      cancelAnimationFrame(boot);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
    setProductsOpen(true);
    setMenu(null);
  }, [pathname]);

  // Lock page scroll while the full-screen mobile menu is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const solid = scrolled || open || menu !== null;
  const blendPage = isBlendRoute(pathname);
  const blended = blendPage && !solid;
  /**
   * Over MorphSlider / footer: light logo + frosted glass chrome (no Soft-UI neu).
   * Mid-page scrolled: Soft-UI neu-bar / neu-chrome.
   */
  const onDark =
    !open && menu === null && ((pathname === "/" && !pastHero) || overFooter);
  // Capsule whenever solid — glass over MorphSlider/footer, Soft-UI mid-page.
  const glassChrome = solid;

  return (
    <>
    <HeaderMegaOverlay
      menu={menu}
      onClose={closeMenu}
      onPanelPointerEnter={cancelMenuIntent}
    />
    <div
      className={cn(
        "pointer-events-none fixed z-50 flex justify-center",
        motionReady &&
          "transition-[padding,inset] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        open
          ? "inset-0 px-0 pt-0"
          : cn(
              "inset-x-0 top-0",
              solid ? "px-[clamp(1rem,2.5vw,2.25rem)]" : "px-0",
              previewOffset
                ? "pt-10"
                : solid
                  ? "pt-[clamp(0.45rem,0.9vw,0.7rem)]"
                  : "pt-0",
            ),
      )}
    >
      <header
        className={cn(
          "pointer-events-auto w-full max-w-[120rem]",
          motionReady &&
            "transition-[border-radius,background-color,box-shadow,border-color,transform,height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open && "flex h-dvh max-h-dvh flex-col overflow-hidden rounded-none",
          glassChrome
            ? onDark
              ? open
                ? "neu-bar-dark rounded-none"
                : "neu-bar-dark rounded-full"
              : open
                ? "neu-bar rounded-none"
                : "neu-bar rounded-full"
            : cn(
                "border-0 bg-transparent shadow-none",
                // Preserve capsule height over footer; flat only at page top.
                solid && !open ? "rounded-full" : "rounded-none",
              ),
          open && !glassChrome && "bg-bg",
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between gap-2 sm:gap-[clamp(0.75rem,2vw,1.5rem)]",
            motionReady &&
              "transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            // Transparent top: match page shell padding. Capsule: tighter inset.
            // Over-footer keeps the same solid padding so height does not change.
            open
              ? "shrink-0 px-[clamp(1rem,4vw,1.5rem)] py-3"
              : solid
                ? // Extra left inset clears the pill radius now that the mark is cropped tight.
                  "pl-[clamp(1.1rem,3.2vw,2.35rem)] pr-[clamp(0.85rem,2.2vw,1.65rem)] py-[0.55rem]"
                : "px-[clamp(1rem,2.5vw,2.25rem)] py-[clamp(0.45rem,0.9vw,0.65rem)]",
          )}
        >
          <Link
            href="/"
            className="relative flex min-w-0 max-w-[48%] shrink items-center leading-none sm:max-w-none sm:shrink-0"
            onClick={() => {
              setOpen(false);
              setMenu(null);
            }}
          >
            <BrandLogo priority onDark={onDark} />
          </Link>

          <div className="hidden min-w-0 flex-1 justify-center lg:flex">
            <NeuNavbar
              onDark={onDark}
              blended={blended}
              activeMenu={menu}
              onMenuToggle={toggleMenu}
              onMenuIntent={intentMenu}
              onMenuIntentCancel={cancelMenuIntent}
              onNavigate={closeMenu}
            />
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <SiteSearch glass={onDark} />
            <ThemeToggle glass={onDark} />
            <Link
              href="/contact"
              className={cn(
                "neu-pressable neu-cta hidden items-center justify-center gap-1.5 rounded-full bg-accent px-[clamp(1rem,1.6vw,1.25rem)] py-1.5 text-sm font-semibold text-white sm:inline-flex",
                "shadow-accent transition-[box-shadow,background-color] duration-200 hover:bg-accent-hover hover:shadow-accent-hover",
              )}
            >
              <Mail size={15} strokeWidth={2.25} aria-hidden />
              Contact us
            </Link>
            <button
              type="button"
              className={cn(
                "neu-pressable inline-flex size-9 items-center justify-center rounded-full lg:hidden",
                onDark
                  ? "neu-raised-dark text-white"
                  : blended
                    ? "bg-transparent text-text shadow-none"
                    : "neu-chrome text-text",
              )}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {open ? (
          <nav className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-[clamp(1rem,4vw,1.5rem)] pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 lg:hidden">
            <button
              type="button"
              aria-expanded={productsOpen}
              onClick={() => setProductsOpen((v) => !v)}
              className="flex w-full items-center justify-between py-3 text-left"
            >
              <span className="type-kicker text-xs text-accent">
                Products
              </span>
              <ChevronDown
                size={18}
                className={cn(
                  "text-text-muted transition-transform duration-200",
                  productsOpen && "rotate-180",
                )}
              />
            </button>
            {productsOpen ? (
              <ul className="mb-3 flex flex-col gap-1 pb-2">
                <li>
                  <Link
                    href="/products"
                    className="block py-2.5 text-base font-medium text-text"
                    onClick={() => setOpen(false)}
                  >
                    All products
                  </Link>
                </li>
                {PRODUCT_NAV.map((item) => (
                  <MobileProductBranch
                    key={item.id}
                    item={item}
                    expanded={mobileExpanded === item.id}
                    onToggle={() =>
                      setMobileExpanded((current) =>
                        current === item.id ? null : item.id,
                      )
                    }
                    onNavigate={() => setOpen(false)}
                  />
                ))}
              </ul>
            ) : null}
            {MOBILE_SECTIONS.map((section) => {
              const expanded = mobileSection === section.id;
              return (
                <div key={section.id} className="border-t border-border py-1">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() =>
                      setMobileSection(expanded ? null : section.id)
                    }
                    className="flex w-full items-center justify-between py-3 text-left"
                  >
                    <span className="type-kicker text-xs text-accent">
                      {section.label}
                    </span>
                    <ChevronDown
                      size={18}
                      className={cn(
                        "text-text-muted transition-transform duration-200",
                        expanded && "rotate-180",
                      )}
                    />
                  </button>
                  {expanded ? (
                    <ul className="mb-2 flex flex-col gap-0.5">
                      <li>
                        <Link
                          href={section.allHref}
                          className="block py-2.5 text-base font-medium text-text"
                          onClick={() => setOpen(false)}
                        >
                          All {section.label.toLowerCase()}
                        </Link>
                      </li>
                      {section.links.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            className="block py-2.5 pl-3 text-sm text-text-muted"
                            onClick={() => setOpen(false)}
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              );
            })}
            <ul className="mt-auto flex flex-col gap-1 border-t border-border pt-4">
              {MOBILE_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "block py-3 text-lg text-text",
                      (item.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(item.href)) &&
                        "font-semibold text-accent",
                    )}
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </header>
    </div>
    </>
  );
}

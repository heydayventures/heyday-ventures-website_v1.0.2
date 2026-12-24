"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Mail, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/marketing/BrandLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { SiteSearch } from "@/components/marketing/SiteSearch";
import { NeuNavbar } from "@/components/marketing/NeuNavbar";
import { MobileMenu } from "@/components/marketing/MobileMenu";
import {
  HeaderMegaOverlay,
  type HeaderMenuId,
} from "@/components/marketing/HeaderMegaOverlay";

export function SiteHeader({
  previewOffset = false,
}: {
  previewOffset?: boolean;
}) {
  const pathname = usePathname();
  const reduce = useReducedMotion() ?? false;
  const headerRef = useRef<HTMLElement>(null);
  const closeTimer = useRef(0);
  const closedHeight = useRef(72);
  const [open, setOpen] = useState(false);
  /** Stays true through the close animation so the panel can shrink smoothly. */
  const [expanded, setExpanded] = useState(false);
  const [menuHeight, setMenuHeight] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [overFooter, setOverFooter] = useState(false);
  /** Transitions stay off until the restored scroll position has been applied. */
  const [motionReady, setMotionReady] = useState(false);
  const [menu, setMenu] = useState<HeaderMenuId | null>(null);

  const openMobileMenu = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closedHeight.current =
      headerRef.current?.getBoundingClientRect().height ?? 72;
    setMenuHeight(closedHeight.current);
    setExpanded(true);
    setOpen(true);
  }, []);

  const closeMobileMenu = useCallback(() => {
    if (!open && !expanded) return;
    setOpen(false);
    if (reduce) {
      window.clearTimeout(closeTimer.current);
      setExpanded(false);
      setMenuHeight(null);
      return;
    }
    setMenuHeight(closedHeight.current);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setExpanded(false);
      setMenuHeight(null);
    }, 520);
  }, [expanded, open, reduce]);

  const closeMenu = useCallback(() => setMenu(null), []);
  // Click (and Enter/Space) only: opens an inactive trigger's menu, switches
  // the panel to a different tab while open, or closes it on the active one.
  const toggleMenu = useCallback(
    (id: HeaderMenuId) => setMenu((current) => (current === id ? null : id)),
    [],
  );

  // The desktop menus have no trigger below `xl`; don't strand one open.
  useEffect(() => {
    if (!menu) return;
    const mq = window.matchMedia("(min-width: 1280px)");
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
    window.clearTimeout(closeTimer.current);
    setOpen(false);
    setExpanded(false);
    setMenuHeight(null);
    setMenu(null);
  }, [pathname]);

  useEffect(() => {
    return () => window.clearTimeout(closeTimer.current);
  }, []);

  // Grow the header from the bar height to the viewport after it mounts open.
  useIsoLayoutEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      setMenuHeight(window.innerHeight);
    });
    const onResize = () => setMenuHeight(window.innerHeight);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  // Close the phone menu if the viewport grows into the desktop nav.
  useEffect(() => {
    if (!expanded) return;
    const mq = window.matchMedia("(min-width: 1280px)");
    const onChange = () => {
      if (mq.matches) closeMobileMenu();
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [expanded, closeMobileMenu]);

  // Lock page scroll while the full-screen mobile menu is open.
  useEffect(() => {
    if (!expanded) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.dataset.mobileMenuOpen = "true";
    return () => {
      document.body.style.overflow = prev;
      delete document.documentElement.dataset.mobileMenuOpen;
    };
  }, [expanded]);

  const solid = scrolled || expanded || menu !== null;
  /** Every marketing page opens with a hero, so the header stays transparent until scroll. */
  const blended = !solid;
  /**
   * Over MorphSlider / footer: light logo + frosted glass chrome (no Soft-UI neu).
   * Mid-page scrolled: Soft-UI neu-bar / neu-chrome.
   */
  const onDark =
    !expanded &&
    menu === null &&
    ((pathname === "/" && !pastHero) || overFooter);
  // Capsule whenever solid — glass over MorphSlider/footer, Soft-UI mid-page.
  const glassChrome = solid;

  return (
    <>
    <HeaderMegaOverlay menu={menu} onClose={closeMenu} />
    <div
      className={cn(
        "pointer-events-none fixed z-50 flex justify-center",
        motionReady &&
          "transition-[padding,inset] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        expanded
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
        ref={headerRef}
        style={
          expanded && menuHeight != null ? { height: menuHeight } : undefined
        }
        className={cn(
          "pointer-events-auto w-full max-w-[120rem]",
          motionReady &&
            !reduce &&
            // Corner radius animates only while closing/idle. Opening squares the
            // bar at once and then drops it down, so no rounded "bubble" flashes
            // as a 9999px radius interpolates towards 0.
            (expanded
              ? "transition-[background-color,box-shadow,border-color,transform,height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              : "transition-[border-radius,background-color,box-shadow,border-color,transform,height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"),
          expanded &&
            "flex max-h-dvh flex-col overflow-hidden rounded-none",
          glassChrome
            ? onDark
              ? expanded
                ? "neu-bar-dark rounded-none"
                : "neu-bar-dark rounded-full"
              : expanded
                ? "neu-bar rounded-none"
                : "neu-bar rounded-full"
            : cn(
                "border-0 bg-transparent shadow-none",
                // Preserve capsule height over footer; flat only at page top.
                solid && !expanded ? "rounded-full" : "rounded-none",
              ),
          expanded && !glassChrome && "bg-bg",
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between gap-2 sm:gap-[clamp(0.75rem,2vw,1.5rem)]",
            motionReady &&
              "transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            // Transparent top: match page shell padding. Capsule: tighter inset.
            // Over-footer keeps the same solid padding so height does not change.
            expanded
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
              closeMobileMenu();
              setMenu(null);
            }}
          >
            <BrandLogo priority onDark={onDark} />
          </Link>

          {/* Logo + five menus + actions need ~1,130 px, so the desktop nav starts at
              xl (1280). Below that it overflowed onto the logo and icons. */}
          <div className="hidden min-w-0 flex-1 justify-center xl:flex">
            <NeuNavbar
              onDark={onDark}
              blended={blended}
              activeMenu={menu}
              onMenuToggle={toggleMenu}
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
                "neu-pressable inline-flex size-9 items-center justify-center rounded-full xl:hidden",
                onDark
                  ? "neu-raised-dark text-white"
                  : blended
                    ? "bg-transparent text-text shadow-none"
                    : "neu-chrome text-text",
              )}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => (open ? closeMobileMenu() : openMobileMenu())}
            >
              <span className="relative size-5">
                <Menu
                  size={20}
                  className={cn(
                    "absolute inset-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    open ? "rotate-90 opacity-0" : "rotate-0 opacity-100",
                    reduce && "transition-none",
                  )}
                />
                <X
                  size={20}
                  className={cn(
                    "absolute inset-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    open ? "rotate-0 opacity-100" : "-rotate-90 opacity-0",
                    reduce && "transition-none",
                  )}
                />
              </span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open ? (
            <motion.div
              key="mobile-menu"
              className="flex min-h-0 flex-1 flex-col xl:hidden"
              // Opens top-down (the panel unrolls below the bar, rows stack down)
              // and closes bottom-up (rows fold back into the bar): one direction
              // of travel both ways, in step with the header height.
              initial={reduce ? false : { clipPath: "inset(0% 0% 100% 0%)", opacity: 0.4 }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)", opacity: 0.4 }}
              transition={{
                duration: reduce ? 0 : 0.45,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <MobileMenu pathname={pathname} onNavigate={closeMobileMenu} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>
    </div>
    </>
  );
}

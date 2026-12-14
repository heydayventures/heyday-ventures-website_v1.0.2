"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isProductDetailPath } from "@/lib/catalog";
import { ArrowUpRight, ChevronsLeft, Megaphone, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type AnnouncementPopupData = {
  id: string;
  title: string;
  body: string;
  href?: string | null;
};

function storageKey(id: string) {
  return `heyday-announcement-dismissed:v2:${id}`;
}

export function AnnouncementPopup({
  announcement,
}: {
  announcement: AnnouncementPopupData | null;
}) {
  const pathname = usePathname();
  // Phones: a detail page's action bar owns the bottom edge.
  const detailPage = isProductDetailPath(pathname ?? "");
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [onGlass, setOnGlass] = useState(pathname === "/");

  useEffect(() => {
    const measure = () => {
      const overHero =
        pathname === "/" && window.scrollY <= window.innerHeight - 88;
      const footer = document.querySelector("footer");
      const overFooter = footer
        ? footer.getBoundingClientRect().top < window.innerHeight - 24
        : false;
      setOnGlass(overHero || overFooter);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [pathname]);

  useEffect(() => {
    setHydrated(true);
    if (!announcement) {
      setOpen(false);
      return;
    }
    try {
      if (window.localStorage.getItem(storageKey(announcement.id)) === "1") {
        setOpen(false);
        return;
      }
    } catch {
      // ignore storage errors
    }
    const timer = window.setTimeout(() => setOpen(true), 700);
    return () => window.clearTimeout(timer);
  }, [announcement]);

  function dismiss() {
    if (announcement) {
      try {
        window.localStorage.setItem(storageKey(announcement.id), "1");
      } catch {
        // ignore
      }
    }
    setOpen(false);
  }

  function reopen() {
    if (announcement) {
      try {
        window.localStorage.removeItem(storageKey(announcement.id));
      } catch {
        // ignore
      }
    }
    setOpen(true);
  }

  if (!announcement || !hydrated) return null;

  return (
    <AnimatePresence mode="wait">
      {open ? (
          <motion.aside
            key="announcement-card"
            role="dialog"
            aria-label={announcement.title}
            initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "floating-dock fixed bottom-4 right-4 z-[80] w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl transition-[background-color,box-shadow,border-color,color] duration-500",
              detailPage && "max-md:hidden",
              onGlass ? "neu-bar-dark text-white" : "neu-panel text-text",
            )}
          >
            <div
              aria-hidden
              className="h-1.5 w-full bg-gradient-to-r from-accent via-accent-hover to-accent"
            />
            <div className="relative p-4 pt-3">
              <button
                type="button"
                onClick={dismiss}
                aria-label="Dismiss announcement"
                className={cn(
                  "neu-pressable absolute right-2.5 top-2.5 inline-flex size-8 items-center justify-center rounded-full",
                  onGlass
                    ? "neu-raised-dark text-white/80 hover:text-white"
                    : "neu-sm text-text-muted hover:text-text",
                )}
              >
                <X size={16} />
              </button>

              <div className="flex items-start gap-3 pr-8">
                <span
                  className={cn(
                    "mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-accent",
                    onGlass ? "bg-white/10" : "bg-accent/12",
                  )}
                >
                  <Megaphone size={16} />
                </span>
                <div>
                  <p className="type-kicker text-[11px] text-accent">
                    Announcement
                  </p>
                  <h2
                    className={cn(
                      "mt-1 font-display text-base font-semibold leading-snug",
                      onGlass ? "text-white" : "text-text",
                    )}
                  >
                    {announcement.title}
                  </h2>
                  <p
                    className={cn(
                      "mt-2 text-sm leading-relaxed",
                      onGlass ? "text-white/70" : "text-text-muted",
                    )}
                  >
                    {announcement.body}
                  </p>
                  {announcement.href ? (
                    <Link
                      href={announcement.href}
                      onClick={dismiss}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition-colors hover:brightness-110"
                    >
                      Learn more
                      <ArrowUpRight size={15} />
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          </motion.aside>
        ) : (
          <motion.button
            key="announcement-tab"
            type="button"
            aria-label="Open announcement"
            title="Open announcement"
            onClick={reopen}
            initial={reduce ? false : { opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: 16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "floating-dock neu-pressable fixed bottom-6 right-0 z-[80] inline-flex h-11 items-center gap-1.5 rounded-l-full rounded-r-none border-r-0 pl-3.5 pr-3 transition-[background-color,box-shadow,border-color,color] duration-500",
              detailPage && "max-md:hidden",
              onGlass
                ? "neu-raised-dark text-white hover:text-white"
                : "neu-sm text-text-muted hover:text-accent",
            )}
          >
            <ChevronsLeft size={18} strokeWidth={2.4} className="text-accent" />
            <Megaphone size={16} strokeWidth={2.2} className="text-accent" />
          </motion.button>
        )}
    </AnimatePresence>
  );
}

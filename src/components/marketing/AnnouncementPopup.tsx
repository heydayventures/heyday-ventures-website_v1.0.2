"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronsLeft, Megaphone, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export type AnnouncementPopupData = {
  id: string;
  title: string;
  body: string;
  href?: string | null;
};

function storageKey(id: string) {
  return `heyday-announcement-dismissed:${id}`;
}

export function AnnouncementPopup({
  announcement,
}: {
  announcement: AnnouncementPopupData | null;
}) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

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
    <>
      <AnimatePresence>
        {open ? (
          <motion.aside
            role="dialog"
            aria-label={announcement.title}
            initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="neu-panel fixed bottom-4 right-4 z-[70] w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl !shadow-[0_18px_40px_rgba(0,0,0,0.35)]"
          >
            <div
              aria-hidden
              className="h-1.5 w-full bg-gradient-to-r from-accent via-[#e23a52] to-accent"
            />
            <div className="relative p-4 pt-3">
              <button
                type="button"
                onClick={dismiss}
                aria-label="Dismiss announcement"
                className="neu-sm neu-pressable absolute right-2.5 top-2.5 inline-flex size-8 items-center justify-center rounded-full text-text-muted hover:text-text"
              >
                <X size={16} />
              </button>

              <div className="flex items-start gap-3 pr-8">
                <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/12 text-accent">
                  <Megaphone size={16} />
                </span>
                <div>
                  <p className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                    Announcement
                  </p>
                  <h2 className="mt-1 font-display text-base font-semibold leading-snug text-text">
                    {announcement.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-text-muted">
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
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {!open ? (
          <motion.button
            type="button"
            aria-label="Open announcement"
            title="Open announcement"
            onClick={reopen}
            initial={reduce ? false : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="neu-pressable fixed bottom-8 right-0 z-[70] inline-flex h-11 items-center rounded-l-full border border-border/80 bg-surface px-3 text-text shadow-[0_8px_20px_rgba(0,0,0,0.25)] hover:text-accent"
          >
            <ChevronsLeft size={18} strokeWidth={2.4} />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </>
  );
}

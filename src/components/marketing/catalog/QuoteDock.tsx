"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ClipboardList } from "lucide-react";
import { isProductDetailPath } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { preloadBomDrawer, useBom } from "./BomProvider";

/**
 * The quote list's entry point: a tab on the left edge, mirroring the
 * announcement tab on the right. It only appears once something is in the
 * list, so the header stays clean and empty pages show nothing extra.
 * On phones it lifts above a detail page's action bar.
 */
export function QuoteDock() {
  const pathname = usePathname() ?? "";
  const reduce = useReducedMotion();
  const { lines, totalUnits, open, setOpen } = useBom();
  const [onGlass, setOnGlass] = useState(false);
  const count = lines.length;
  const detailPage = isProductDetailPath(pathname);

  // Same glass treatment as the announcement tab over the home hero and footer.
  useEffect(() => {
    const measure = () => {
      const overHero = pathname === "/" && window.scrollY <= window.innerHeight - 88;
      const footer = document.querySelector("footer");
      const overFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight - 24 : false;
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

  const show = count > 0 && !open;

  return (
    <AnimatePresence>
      {show ? (
        <motion.button
          key="quote-dock"
          type="button"
          onClick={() => setOpen(true)}
          onPointerEnter={preloadBomDrawer}
          onFocus={preloadBomDrawer}
          initial={reduce ? false : { opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? undefined : { opacity: 0, x: -16 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          aria-label={`Open the quote list, ${count} ${count === 1 ? "product" : "products"}, ${totalUnits} ${totalUnits === 1 ? "unit" : "units"}`}
          className={cn(
            "floating-dock neu-pressable fixed left-0 z-[80] inline-flex h-11 items-center gap-2 rounded-l-none rounded-r-full border-l-0 pl-3 pr-3.5 text-sm font-semibold transition-[background-color,box-shadow,border-color,color] duration-500",
            detailPage ? "bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:bottom-6" : "bottom-6",
            onGlass ? "neu-raised-dark text-white" : "neu-sm text-text hover:text-accent",
          )}
        >
          <ClipboardList size={17} strokeWidth={2.2} className="text-accent" aria-hidden />
          <span>Quote</span>
          <span
            aria-hidden
            className="inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[0.7rem] leading-5 text-white tabular-nums"
          >
            {count}
          </span>
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}

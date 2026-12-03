"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { HeaderMenuId } from "@/components/marketing/HeaderMegaOverlay";

type NavItem =
  | { href: string; label: string; menu?: undefined }
  | { href: string; label: string; menu: HeaderMenuId };

const DEFAULT_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products", menu: "products" },
  { href: "/solutions", label: "Solutions", menu: "solutions" },
  { href: "/industries", label: "Industries", menu: "industries" },
  { href: "/about", label: "Company", menu: "company" },
];

/* Fast departure, soft landing — ease-out cubic */
const PILL_SLIDE = {
  type: "tween" as const,
  duration: 0.42,
  ease: [0.16, 1, 0.3, 1] as const,
};

function textClass({
  highlighted,
  onDark,
  blended,
}: {
  highlighted: boolean;
  onDark: boolean;
  blended: boolean;
}) {
  if (blended) {
    return highlighted
      ? onDark
        ? "text-white"
        : "text-accent"
      : onDark
        ? "text-white/75 hover:text-white"
        : "text-text-muted hover:text-text";
  }
  if (onDark) {
    return highlighted
      ? "text-white"
      : "text-white/75 hover:text-white";
  }
  return highlighted
    ? "text-accent"
    : "text-text-muted hover:text-text";
}

function activePillClass({
  onDark,
  blended,
}: {
  onDark: boolean;
  blended: boolean;
}) {
  if (blended) {
    return onDark
      ? "border border-white/45 bg-white/10"
      : "border border-accent/35 bg-accent/5";
  }
  if (onDark) {
    return "border border-white/15 bg-white/10";
  }
  return "neu-nav-active border border-transparent";
}

export function NeuNavbar({
  items = DEFAULT_ITEMS,
  onDark = false,
  blended = false,
  activeMenu = null,
  onMenuToggle,
  onMenuIntent,
  onMenuIntentCancel,
  onNavigate,
  className,
}: {
  items?: readonly NavItem[];
  onDark?: boolean;
  /** Transparent over hero — no inset track until scrolled. */
  blended?: boolean;
  activeMenu?: HeaderMenuId | null;
  onMenuToggle?: (menu: HeaderMenuId) => void;
  /** Open or switch a menu after a short hover dwell. Does not toggle closed. */
  onMenuIntent?: (menu: HeaderMenuId) => void;
  /** Drop a pending hover-intent switch (pointer left the trigger). */
  onMenuIntentCancel?: () => void;
  /** Close an open mega menu (e.g. Home while Products is expanded). */
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const reduce = useReducedMotion();
  const pillTransition = reduce ? { duration: 0 } : PILL_SLIDE;

  return (
    <nav
      aria-label="Main"
      className={cn(
        "relative flex items-center gap-1 rounded-full",
        blended
          ? "bg-transparent p-0 shadow-none"
          : onDark
            ? "neu-inset-dark p-1"
            : "neu-inset p-1",
        className,
      )}
    >
      {items.map((item) => {
        const onRoute =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const menuOpen = item.menu !== undefined && activeMenu === item.menu;
        // While a menu is open only its trigger stays lit.
        const highlighted = activeMenu ? menuOpen : onRoute;
        const base = cn(
          "neu-pressable relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium shadow-none transition-colors duration-200",
          textClass({ highlighted, onDark, blended }),
        );
        const activeChrome = highlighted ? (
          <>
            <motion.span
              layoutId="neu-nav-active-pill"
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 z-0 rounded-full",
                activePillClass({ onDark, blended }),
              )}
              transition={pillTransition}
            />
            <motion.span
              layoutId="neu-nav-active-underline"
              aria-hidden
              className="pointer-events-none absolute bottom-1 left-1/2 z-0 h-0.5 w-3 -translate-x-1/2 rounded-full bg-accent"
              transition={pillTransition}
            />
          </>
        ) : null;

        if (item.menu !== undefined && onMenuToggle) {
          const menu = item.menu;
          return (
            <button
              key={item.href}
              type="button"
              data-mega-trigger={menu}
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? "header-mega" : undefined}
              onClick={() => onMenuToggle(menu)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") onMenuIntent?.(menu);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") onMenuIntentCancel?.();
              }}
              className={base}
            >
              {activeChrome}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                {item.label}
                <ChevronDown
                  size={15}
                  strokeWidth={2.25}
                  aria-hidden
                  className={cn(
                    "transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    menuOpen && "rotate-180",
                  )}
                />
              </span>
            </button>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={onRoute ? "page" : undefined}
            className={base}
            onClick={() => {
              onNavigate?.();
              // Closing the mega menu remounts the header in the same click;
              // push so Home still navigates from Products / Solutions / etc.
              if (pathname !== item.href) {
                router.push(item.href);
              }
            }}
          >
            {activeChrome}
            <span className="relative z-10">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

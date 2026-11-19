"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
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

function pillClass({
  highlighted,
  onDark,
  blended,
}: {
  highlighted: boolean;
  onDark: boolean;
  blended: boolean;
}) {
  if (blended) {
    if (highlighted) {
      return onDark
        ? "border border-white/45 bg-white/10 text-white"
        : "border border-accent/35 bg-accent/5 text-accent";
    }
    return onDark
      ? "border border-transparent text-white/75 hover:text-white"
      : "border border-transparent text-text-muted hover:text-text";
  }
  if (onDark) {
    return highlighted
      ? "border border-white/15 bg-white/10 text-white"
      : "border border-transparent text-white/75 hover:text-white";
  }
  return highlighted
    ? "neu-inset border border-transparent text-accent"
    : "border border-transparent text-text-muted hover:text-text";
}

export function NeuNavbar({
  items = DEFAULT_ITEMS,
  onDark = false,
  blended = false,
  activeMenu = null,
  onMenuToggle,
  onNavigate,
  className,
}: {
  items?: readonly NavItem[];
  onDark?: boolean;
  /** Transparent over hero — no inset track until scrolled. */
  blended?: boolean;
  activeMenu?: HeaderMenuId | null;
  onMenuToggle?: (menu: HeaderMenuId) => void;
  /** Close an open mega menu (e.g. Home while Products is expanded). */
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav
      aria-label="Main"
      className={cn(
        "flex items-center gap-1 rounded-full",
        blended ? "bg-transparent p-0 shadow-none" : "neu-inset p-1",
        !blended && onDark && "neu-inset-dark",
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
          "neu-pressable relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium shadow-none transition-[color,box-shadow,background-color,transform] duration-200",
          pillClass({ highlighted, onDark, blended }),
        );
        const underline = (
          <span
            aria-hidden
            className={cn(
              "absolute bottom-1 left-1/2 h-0.5 w-3 -translate-x-1/2 rounded-full bg-accent transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
              highlighted ? "scale-x-100" : "scale-x-0",
            )}
          />
        );

        if (item.menu !== undefined && onMenuToggle) {
          const menu = item.menu;
          return (
            <button
              key={item.href}
              type="button"
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? "header-mega" : undefined}
              onClick={() => onMenuToggle(menu)}
              className={base}
            >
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
              {underline}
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
            {item.label}
            {underline}
          </Link>
        );
      })}
    </nav>
  );
}

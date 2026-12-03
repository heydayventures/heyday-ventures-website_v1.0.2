"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  ClipboardList,
  FileText,
  ImageIcon,
  Inbox,
  LayoutDashboard,
  Megaphone,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS: Array<{
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
}> = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/pages", label: "Pages", icon: FileText },
  { href: "/admin/media", label: "Media", icon: ImageIcon },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/submissions", label: "Submissions", icon: Inbox },
  { href: "/admin/quotes", label: "Quotes", icon: ClipboardList },
  { href: "/admin/products", label: "Products", icon: Boxes },
];

export function AdminSidebar({ email }: { email?: string | null }) {
  const pathname = usePathname();

  return (
    <aside className="flex w-full flex-col border-b border-border bg-surface md:min-h-dvh md:w-60 md:border-b-0 md:border-r">
      <div className="px-4 py-4">
        <p className="font-display text-sm font-semibold tracking-tight">
          Heyday <span className="text-accent">Admin</span>
        </p>
        {email ? (
          <p className="mt-1 truncate text-xs text-text-muted">{email}</p>
        ) : null}
      </div>
      <nav className="flex gap-1 overflow-x-auto px-2 pb-3 md:flex-col md:overflow-visible md:px-2">
        {LINKS.map((link) => {
          const active = link.exact
            ? pathname === link.href
            : pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm whitespace-nowrap",
                active
                  ? "bg-accent/15 text-accent"
                  : "text-text-muted hover:bg-bg hover:text-text",
              )}
            >
              <Icon size={16} />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto hidden border-t border-border p-3 md:block">
        <form
          action="/api/auth/signout"
          // Server action sign-out lives on dashboard; link home as fallback
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-text-muted hover:text-text"
          >
            <LogOut size={16} />
            View site
          </Link>
        </form>
      </div>
    </aside>
  );
}

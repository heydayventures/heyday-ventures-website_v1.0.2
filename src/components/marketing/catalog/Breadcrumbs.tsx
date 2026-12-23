import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { getSiteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; href: string };

/**
 * BreadcrumbList structured data for search results, plus a visible trail
 * (ending with the current page) only once a visitor is three levels deep,
 * e.g. Products > Dataloggers > HS-DL Pro. A one- or two-level trail adds
 * nothing the header menu doesn't, so it keeps only the page's top spacing.
 */
export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  if (items.length === 0) return null;
  const base = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: `${base}${item.href}`,
    })),
  };

  const script = (
    <script
      type="application/ld+json"
      // Static, server-built JSON; no user input reaches it.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
  if (items.length < 3) return <div className={className}>{script}</div>;

  return (
    <nav aria-label="Breadcrumb" className={cn("pdp-crumbs", className)}>
      <ol>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={item.href}>
              {last ? (
                <span aria-current="page">{item.label}</span>
              ) : (
                <Link href={item.href}>
                  {index === 0 ? <LayoutGrid size={13} className="pdp-crumbs__home" aria-hidden /> : null}
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      {script}
    </nav>
  );
}

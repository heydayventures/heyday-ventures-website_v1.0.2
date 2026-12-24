import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CATEGORY_PAGE } from "@/lib/catalog";
import "@/components/marketing/CompanyPages.css";
import "@/components/marketing/NotFound.css";

const LINKS: readonly { href: string; label: string }[] = [
  { href: "/products", label: "All products" },
  { href: CATEGORY_PAGE["weather-monitoring-station"], label: "Weather monitoring station" },
  { href: "/solutions", label: "Solutions" },
  { href: "/contact", label: "Contact us" },
];

/** The 404 body, shown inside the site header and footer. */
export function NotFoundView() {
  return (
    <section className="site-shell nf" aria-labelledby="nf-title">
      <p className="nf-code" aria-hidden>
        404
      </p>
      <p className="co-kicker">Page not found</p>
      <h1 id="nf-title" className="nf-title">
        This page doesn&apos;t exist or has moved
      </h1>
      <p className="nf-lede">The link may be out of date. These pages may help:</p>
      <nav aria-label="Popular pages">
        <ul className="nf-links">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="co-btn">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Link href="/" className="co-btn co-btn--primary nf-home">
        <ArrowLeft size={16} aria-hidden /> Back to home
      </Link>
    </section>
  );
}

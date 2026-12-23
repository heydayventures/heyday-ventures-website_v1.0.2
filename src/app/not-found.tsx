import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

const LINKS = [
  { href: "/products", label: "All products" },
  { href: "/products/weather-monitoring-station", label: "Weather monitoring station" },
  { href: "/contact", label: "Contact us" },
] as const;

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60dvh] max-w-lg flex-col items-start justify-center px-4 py-24">
      <p className="type-kicker text-sm text-accent">404</p>
      <h1 className="mt-3 font-display text-3xl font-semibold text-text">Page not found</h1>
      <p className="mt-3 text-text-muted">
        The page you asked for doesn&apos;t exist or has moved. These may help:
      </p>
      <ul className="mt-6 flex flex-wrap gap-2">
        {LINKS.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="inline-flex rounded-full border border-border px-4 py-2 text-sm font-semibold text-text hover:border-accent hover:text-accent"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/" className="mt-8 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white">
        Back to home
      </Link>
    </main>
  );
}

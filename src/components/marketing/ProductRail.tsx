"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Product } from "@/lib/products";

export function ProductRail({ products }: { products: Product[] }) {
  return (
    <ul className="divide-y divide-border border-y border-border">
      {products.map((item, index) => (
        <li key={item.slug}>
          <Link
            href={`/products/${item.slug}`}
            className="group relative block overflow-hidden py-8 transition-colors sm:py-10"
          >
            <motion.span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-0 bg-accent/[0.04] transition-[width] duration-500 group-hover:w-full"
            />
            <div className="relative grid gap-3 sm:grid-cols-[5rem_1fr_auto] sm:items-baseline sm:gap-8">
              <span className="font-display text-sm font-semibold tracking-[0.2em] text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-display text-2xl font-semibold tracking-tight text-text transition-colors group-hover:text-accent sm:text-3xl">
                  {item.title}
                </h3>
                <p className="mt-2 max-w-2xl text-sm text-text-muted sm:text-base">
                  {item.blurb}
                </p>
              </div>
              <span className="font-display text-sm font-semibold text-accent opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:translate-x-2">
                Open →
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { compareHref, COMPARE_MAX, useCompare } from "./CompareProvider";

/**
 * Desktop-only tray, docked bottom-centre so it never meets the bottom-right
 * announcement pill. Phones use the inline CompareToggle link instead.
 */
export function CompareTray() {
  const pathname = usePathname();
  const { items, remove, clear } = useCompare();
  if (items.length === 0 || pathname?.startsWith("/products/compare")) return null;

  return (
    <div className="compare-tray" role="region" aria-label="Products to compare">
      <ul>
        {items.map((item) => (
          <li key={item.slug}>
            <span>{item.name}</span>
            <button type="button" onClick={() => remove(item.slug)} aria-label={`Remove ${item.name} from compare`}>
              <X size={13} aria-hidden />
            </button>
          </li>
        ))}
        {Array.from({ length: COMPARE_MAX - items.length }, (_, i) => (
          <li key={`slot-${i}`} className="is-empty" aria-hidden>
            Add a product
          </li>
        ))}
      </ul>
      <button type="button" className="compare-tray__clear" onClick={clear}>
        Clear
      </button>
      {items.length >= 2 ? (
        <Link href={compareHref(items)} className="compare-tray__go">
          Compare {items.length}
        </Link>
      ) : (
        <span className="compare-tray__hint">Pick one more</span>
      )}
    </div>
  );
}

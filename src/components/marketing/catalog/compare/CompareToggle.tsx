"use client";

import Link from "next/link";
import { compareHref, useCompareMaybe, type CompareItem } from "./CompareProvider";

/**
 * Inline "Compare" checkbox for a card or hero. On phones it is the only way
 * into compare (no fixed tray there), so once two are picked it also shows a
 * link straight to the comparison.
 */
export function CompareToggle({ product }: { product: CompareItem }) {
  const compare = useCompareMaybe();
  if (!compare) return null;
  const { has, toggle, full, items } = compare;
  const checked = has(product.slug);
  const disabled = !checked && full;

  return (
    <span className="compare-toggle">
      <label className={disabled ? "compare-toggle__label is-disabled" : "compare-toggle__label"}>
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={() => toggle(product)}
        />
        <span>{disabled ? "Compare full" : "Compare"}</span>
      </label>
      {checked && items.length >= 2 ? (
        <Link href={compareHref(items)} className="compare-toggle__go md:hidden">
          View {items.length} →
        </Link>
      ) : null}
    </span>
  );
}

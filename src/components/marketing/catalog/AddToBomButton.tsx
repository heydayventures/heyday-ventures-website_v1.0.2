"use client";

import { useEffect, useRef, useState } from "react";
import { useBom } from "./BomProvider";

export function AddToBomButton({
  productId,
  sku,
  name,
  onAdded,
  variant = "chip",
}: {
  productId: string;
  sku: string;
  name: string;
  /** Called after a successful add — lets a host dialog close itself. */
  onAdded?: () => void;
  /** "primary" is the big hero button on detail pages. */
  variant?: "chip" | "primary";
}) {
  const { add, lines, setOpen } = useBom();
  const inBom = lines.some((line) => line.productId === productId);
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function onClick() {
    if (inBom) {
      setOpen(true);
      return;
    }
    add({ productId, sku, name });
    setJustAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setJustAdded(false), 1800);
    onAdded?.();
  }

  const label = inBom ? "✓ In quote" : justAdded ? "✓ Added" : "+ Add to quote";

  return (
    <>
      <button
        type="button"
        className={
          variant === "primary"
            ? inBom
              ? "pdp-btn pdp-btn--primary is-in"
              : "pdp-btn pdp-btn--primary"
            : inBom
              ? "catalog-card__add catalog-card__add--in"
              : "catalog-card__add"
        }
        onClick={onClick}
        title={inBom ? `${name} is in your quote list — open it` : `Add ${name} to your quote list`}
      >
        {label}
      </button>
      <span className="sr-only" role="status">
        {justAdded ? `${name} added to your quote list.` : ""}
      </span>
    </>
  );
}

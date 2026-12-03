"use client";

import { useEffect, useRef, useState } from "react";
import { useBom } from "./BomProvider";

export function AddToBomButton({
  productId,
  sku,
  name,
  onAdded,
}: {
  productId: string;
  sku: string;
  name: string;
  /** Called after a successful add — lets a host dialog close itself. */
  onAdded?: () => void;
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

  const label = inBom ? "✓ In BOM" : justAdded ? "✓ Added" : "+ Add to BOM";

  return (
    <>
      <button
        type="button"
        className={inBom ? "catalog-card__add catalog-card__add--in" : "catalog-card__add"}
        onClick={onClick}
        title={inBom ? `${name} is in your BOM — open the BOM` : `Add ${name} to your BOM`}
      >
        {label}
      </button>
      <span className="sr-only" role="status">
        {justAdded ? `${name} added to your bill of materials.` : ""}
      </span>
    </>
  );
}

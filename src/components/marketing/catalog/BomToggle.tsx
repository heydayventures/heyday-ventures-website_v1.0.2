"use client";

import { useBom } from "./BomProvider";

export function BomToggle() {
  const { lines, totalUnits, setOpen } = useBom();
  const count = lines.length;
  return (
    <button
      type="button"
      className={count > 0 ? "catalog-bom-toggle catalog-bom-toggle--filled" : "catalog-bom-toggle"}
      onClick={() => setOpen(true)}
      aria-label={
        count === 0
          ? "Open the quote list — empty"
          : `Open the quote list — ${count} ${count === 1 ? "line" : "lines"}, ${totalUnits} ${totalUnits === 1 ? "unit" : "units"}`
      }
    >
      Quote
      <span aria-hidden>{count}</span>
    </button>
  );
}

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
          ? "Open the bill of materials — empty"
          : `Open the bill of materials — ${count} ${count === 1 ? "line" : "lines"}, ${totalUnits} ${totalUnits === 1 ? "unit" : "units"}`
      }
    >
      BOM
      <span aria-hidden>{count}</span>
    </button>
  );
}

"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

export function BorderBeam({
  active = true,
  children,
}: {
  active?: boolean;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  if (!active) return children;
  return (
    <div className="catalog-beam-frame">
      {children}
      <span
        className={reduce ? "catalog-border-beam catalog-border-beam--still" : "catalog-border-beam"}
        aria-hidden
      />
    </div>
  );
}

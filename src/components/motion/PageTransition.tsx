import type { ReactNode } from "react";

/** CSS-only entrance; never hides server-rendered content behind hydration. */
export function PageTransition({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}

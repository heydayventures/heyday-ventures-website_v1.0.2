import type { ReactNode } from "react";
import { PageTransition } from "@/components/motion/PageTransition";

/** Templates remount per navigation, so the entrance plays on every route. */
export default function MarketingTemplate({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}

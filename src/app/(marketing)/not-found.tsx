import type { Metadata } from "next";
import { NotFoundView } from "@/components/marketing/NotFoundView";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function MarketingNotFound() {
  return <NotFoundView />;
}

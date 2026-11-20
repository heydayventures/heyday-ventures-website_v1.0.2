import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/marketing/ComingSoonPage";

export const metadata: Metadata = {
  title: "Products",
  description: "Heyday Ventures products — coming soon.",
};

export default function ProductsPage() {
  return (
    <ComingSoonPage
      sectionLabel="Products"
      description="Purpose-built platforms for monitoring, sensing, analysis, and forecasting — launching soon."
    />
  );
}

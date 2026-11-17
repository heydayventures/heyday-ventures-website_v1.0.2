import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { ProductRail } from "@/components/marketing/ProductRail";
import { Reveal } from "@/components/motion/Reveal";
import { PRODUCTS } from "@/lib/products";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Sun SCADA, Weather Sensors, PV Analyzer, and Sky Insight solar forecasting from Heyday Ventures.",
};

export default function ProductsPage() {
  return (
    <>
      <PageHero
        title="Products"
        description="Purpose-built platforms for solar monitoring, sensing, analysis, and forecasting."
      />
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <p className="mb-10 max-w-2xl text-text-muted">
            Each product stands alone — and together they form a closed loop from
            field data to operator decisions.
          </p>
        </Reveal>
        <ProductRail products={PRODUCTS} />
      </div>
    </>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/marketing/PageHero";
import { HubGroups } from "@/components/marketing/catalog/HubGroups";
import { SignalChain } from "@/components/marketing/catalog/SignalChain";
import { ActionSearchBar } from "@/components/marketing/catalog/ui/ActionSearchBar";
import { CATEGORY_PAGE } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog-server";
import "@/components/marketing/catalog/Catalog.css";
import "@/components/marketing/catalog/pdp/pdp.css";


export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Products",
    description:
      "Weather stations, Heyday dataloggers, SUN-SCADA, CMS, EMS, BESS and partner instruments.",
  };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  // Old ?category= links go to the category's own page.
  if (category && CATEGORY_PAGE[category]) redirect(CATEGORY_PAGE[category]);
  const catalog = await getCatalog();

  return (
    <>
      <PageHero
        title="Products"
        description="Sensors, loggers and the software that runs a plant, from the roof to the fleet desk."
      />
      <div className="site-shell pb-16">
        <div className="catalog-howto">
          <SignalChain
            kicker="One connected stack"
            title="From the roof to the fleet desk"
            summary="A reading travels from a sensor on the mast, through a Heyday logger, to plant and fleet software. Each step links to its products."
          />
        </div>

        <div className="hub-groups__bar">
          <p className="type-kicker text-xs text-accent">Browse by category</p>
          <ActionSearchBar />
        </div>
        <HubGroups categories={catalog.categories} />

      </div>
    </>
  );
}

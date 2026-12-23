import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/marketing/ComingSoonPage";
import { metadataForPageSlug } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("industries", {
    title: "Industries",
    description: "Heyday Ventures industries — coming soon.",
    path: "/industries",
    noindex: true,
  });
}

export default function IndustriesPage() {
  return (
    <ComingSoonPage
      sectionLabel="Industries"
      description="Built for real energy operations across solar, wind, agri, and more — launching soon."
    />
  );
}

import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/marketing/ComingSoonPage";
import { metadataForPageSlug } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("solutions", {
    title: "Solutions",
    description: "Heyday Ventures solutions — coming soon.",
  });
}

export default function SolutionsPage() {
  return (
    <ComingSoonPage
      sectionLabel="Solutions"
      description="Stacks operators can trust — from the field to the control room. Launching soon."
    />
  );
}

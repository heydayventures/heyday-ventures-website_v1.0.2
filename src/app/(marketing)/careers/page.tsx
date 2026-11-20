import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/marketing/ComingSoonPage";
import { metadataForPageSlug } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("careers", {
    title: "Careers",
    description: "Heyday Ventures careers — coming soon.",
  });
}

export default function CareersPage() {
  return (
    <ComingSoonPage
      sectionLabel="Careers"
      description="Join the team building technology for solar and energy operations — launching soon."
    />
  );
}

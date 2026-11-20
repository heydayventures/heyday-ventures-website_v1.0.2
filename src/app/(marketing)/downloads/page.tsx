import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/marketing/ComingSoonPage";
import { metadataForPageSlug } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("downloads", {
    title: "Downloads",
    description: "Heyday Ventures downloads — coming soon.",
  });
}

export default function DownloadsPage() {
  return (
    <ComingSoonPage
      sectionLabel="Downloads"
      description="Datasheets, brochures, and resources for partners — launching soon."
    />
  );
}

import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/marketing/ComingSoonPage";

export const metadata: Metadata = {
  title: "Blogs",
  description: "Heyday Ventures blogs — coming soon.",
};

export default function BlogsPage() {
  return (
    <ComingSoonPage
      sectionLabel="Blogs"
      description="Perspectives from the field — launching soon."
    />
  );
}

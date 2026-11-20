import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/marketing/ComingSoonPage";

export const metadata: Metadata = {
  title: "Knowledge articles",
  description: "Heyday Ventures knowledge articles — coming soon.",
};

export default function KnowledgePage() {
  return (
    <ComingSoonPage
      sectionLabel="Knowledge"
      description="Guides for operators and EPCs — launching soon."
    />
  );
}

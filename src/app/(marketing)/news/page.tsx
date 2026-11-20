import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/marketing/ComingSoonPage";

export const metadata: Metadata = {
  title: "News",
  description: "Heyday Ventures news — coming soon.",
};

export default function NewsPage() {
  return (
    <ComingSoonPage
      sectionLabel="News"
      description="Company updates and announcements — launching soon."
    />
  );
}

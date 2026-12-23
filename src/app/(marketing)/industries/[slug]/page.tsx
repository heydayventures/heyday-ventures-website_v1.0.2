import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { ComingSoonPage } from "@/components/marketing/ComingSoonPage";
import { INDUSTRIES, getIndustry } from "@/lib/site-nav";

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const industry = getIndustry(slug);
  if (!industry) return { title: "Industry" };
  return buildMetadata({
    title: industry.label,
    description: `${industry.label} — coming soon from Heyday Ventures.`,
    path: `/industries/${slug}`,
    noindex: true,
  });
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = getIndustry(slug);
  if (!industry) notFound();

  return (
    <ComingSoonPage
      sectionLabel={industry.label}
      description={`${industry.description} — this industry page is launching soon.`}
    />
  );
}

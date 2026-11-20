import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoonPage } from "@/components/marketing/ComingSoonPage";
import { SOLUTIONS, getSolution } from "@/lib/site-nav";

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) return { title: "Solution" };
  return {
    title: solution.label,
    description: `${solution.label} — coming soon from Heyday Ventures.`,
  };
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) notFound();

  return (
    <ComingSoonPage
      sectionLabel={solution.label}
      description={`${solution.description} — this solution page is launching soon.`}
    />
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoonPage } from "@/components/marketing/ComingSoonPage";
import { SolutionPage } from "@/components/marketing/SolutionPage";
import { buildMetadata } from "@/lib/seo";
import { SOLUTIONS, getSolution } from "@/lib/site-nav";
import { solutionContent } from "@/lib/solutions-content";
import "@/components/marketing/CompanyPages.css";
import "@/components/marketing/SolutionsPage.css";
import "@/components/marketing/catalog/pdp/pdp.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) return { title: "Solution" };
  const content = solutionContent(slug);
  if (!content) {
    // Solutions without content yet stay out of search until they launch.
    return buildMetadata({
      title: solution.label,
      description: `${solution.label}: coming soon from Heyday Ventures.`,
      path: `/solutions/${slug}`,
      noindex: true,
    });
  }
  return buildMetadata({
    title: content.seoTitle,
    description: content.seoDescription,
    path: `/solutions/${slug}`,
    image: { url: content.image.src, alt: content.image.alt },
  });
}

export default async function SolutionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) notFound();
  const content = solutionContent(slug);
  if (!content) {
    return (
      <ComingSoonPage
        sectionLabel={solution.label}
        description={`${solution.description} This solution page is launching soon.`}
      />
    );
  }
  return <SolutionPage solution={solution} content={content} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SolutionItemPage } from "@/components/marketing/SolutionItemPage";
import { buildMetadata } from "@/lib/seo";
import { getSolution } from "@/lib/site-nav";
import { SOLUTION_ITEMS, getSolutionItem } from "@/lib/solution-items";
import "@/components/marketing/CompanyPages.css";
import "@/components/marketing/SolutionsPage.css";
import "@/components/marketing/catalog/pdp/pdp.css";

/** Only items with content in lib/solution-items.ts have a page; anything else is a real 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(SOLUTION_ITEMS).map((key) => {
    const [slug, item] = key.split("/");
    return { slug, item };
  });
}

type Props = { params: Promise<{ slug: string; item: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, item } = await params;
  const content = getSolutionItem(slug, item);
  if (!content) return {};
  return buildMetadata({
    title: content.seoTitle,
    description: content.seoDescription,
    path: `/solutions/${slug}/${item}`,
    image: { url: content.image.src, alt: content.image.alt },
  });
}

export default async function SolutionItemRoute({ params }: Props) {
  const { slug, item } = await params;
  const solution = getSolution(slug);
  const content = getSolutionItem(slug, item);
  if (!solution || !content || !solution.items.some((entry) => entry.id === item)) notFound();
  return <SolutionItemPage solution={solution} itemId={item} content={content} />;
}

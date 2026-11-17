import type { Metadata } from "next";
import { getPageBySlug } from "@/lib/content";

export async function metadataForPageSlug(
  slug: string,
  fallback: { title: string; description: string },
): Promise<Metadata> {
  const page = await getPageBySlug(slug);
  const title = page?.seoTitle || page?.title || fallback.title;
  const description = page?.seoDesc || fallback.description;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
    },
  };
}

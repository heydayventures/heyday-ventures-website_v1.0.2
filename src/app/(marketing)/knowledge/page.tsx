import type { Metadata } from "next";
import { ArticleIndex } from "@/components/marketing/articles/ArticleIndex";
import { ARTICLE_KINDS } from "@/lib/articles";
import { buildMetadata } from "@/lib/seo";
import "@/components/marketing/CompanyPages.css";
import "@/components/marketing/articles/Articles.css";

const META = ARTICLE_KINDS.knowledge;

export const metadata: Metadata = buildMetadata({
  title: META.seoTitle,
  description: META.seoDescription,
  path: META.path,
});

export default function KnowledgePage() {
  return <ArticleIndex kind="knowledge" />;
}

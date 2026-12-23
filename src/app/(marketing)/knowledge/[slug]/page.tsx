import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticlePage } from "@/components/marketing/articles/ArticlePage";
import { articleHref, articlesOf, getArticle } from "@/lib/articles";
import { buildMetadata } from "@/lib/seo";
import "@/components/marketing/CompanyPages.css";
import "@/components/marketing/articles/Articles.css";

/** Only the articles in lib/articles.ts exist; any other slug is a real 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return articlesOf("knowledge").map((article) => ({ slug: article.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = getArticle("knowledge", (await params).slug);
  if (!article) return {};
  const base = buildMetadata({
    title: article.title,
    description: article.description,
    path: articleHref(article),
    image: { url: article.image.src, alt: article.image.alt },
  });
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: article.published,
      modifiedTime: article.updated ?? article.published,
    },
  };
}

export default async function KnowledgeArticleRoute({ params }: Props) {
  const article = getArticle("knowledge", (await params).slug);
  if (!article) notFound();
  return <ArticlePage article={article} />;
}

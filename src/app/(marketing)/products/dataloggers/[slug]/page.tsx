import type { Metadata } from "next";
import { LoggerPage, loggerMetadata } from "../loggerPage";
import { staticCatalog } from "@/lib/catalog";
import "@/components/marketing/catalog/Catalog.css";

export function generateStaticParams() {
  const loggers = staticCatalog().categories.find((category) => category.slug === "dataloggers");
  return (loggers?.products ?? []).map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return loggerMetadata(slug);
}

export default async function DataloggerModelPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <LoggerPage slug={slug} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/marketing/PageHero";
import { MarketingCta } from "@/components/marketing/MarketingCta";
import { Reveal } from "@/components/motion/Reveal";
import { PRODUCTS, getProduct } from "@/lib/products";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product" };
  return { title: product.title, description: product.description };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  return (
    <>
      <PageHero title={product.title} description={product.description}>
        <MarketingCta href="/contact" label="Discuss this product" />
      </PageHero>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <p className="max-w-3xl font-display text-2xl font-medium leading-snug tracking-tight text-text sm:text-3xl">
            {product.body}
          </p>
        </Reveal>
        <ul className="mt-14 divide-y divide-border border-y border-border">
          {product.highlights.map((item, i) => (
            <li
              key={item}
              className="grid gap-3 py-7 sm:grid-cols-[5rem_1fr] sm:items-baseline sm:gap-8"
            >
              <Reveal delay={i * 0.05}>
                <span className="font-display text-sm font-semibold tracking-[0.2em] text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </Reveal>
              <Reveal delay={i * 0.05 + 0.04}>
                <p className="text-base text-text sm:text-lg">{item}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

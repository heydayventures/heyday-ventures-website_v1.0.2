import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import type { ProductImage } from "@/lib/product-images";
import { AddToBomButton } from "./AddToBomButton";
import { BayArt, type Silhouette } from "./ProductArt";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";

export type CategoryItem = {
  slug: string;
  sku: string;
  href: string;
  name: string;
  kicker: string;
  summary: string;
  facts: { label: string; value: string }[];
  image: ProductImage | null;
  drawing: Silhouette;
  cta: string;
};

/** Shared top of the dataloggers, software and partner category pages. */
export function CategoryHeader({
  crumbs,
  kicker,
  title,
  summary,
  children,
}: {
  crumbs: Crumb[];
  kicker: string;
  title: string;
  summary: string;
  children?: ReactNode;
}) {
  // Every category page opens with its trail, so the space under the header
  // matches. A kicker that repeats the current crumb or the title is dropped.
  const same = (a?: string, b?: string) =>
    Boolean(a && b) && a!.trim().toLowerCase() === b!.trim().toLowerCase();
  const showKicker = !same(kicker, title) && !same(kicker, crumbs.at(-1)?.label);
  return (
    <>
      <Breadcrumbs className="site-shell pt-24 sm:pt-28" items={crumbs} />
      <header className="site-shell cat-head">
        {showKicker ? <p className="type-kicker text-xs text-accent">{kicker}</p> : null}
        <h1 className="pdp-title">{title}</h1>
        <p className="pdp-summary sm:text-lg">{summary}</p>
        {children}
      </header>
    </>
  );
}

/**
 * Product cards: picture, short description, a few facts, then the details page.
 * Card titles are h2 on a plain category page; pass headingLevel={3} when the
 * grid sits under its own section h2.
 */
export function CategoryGrid({ items, headingLevel = 2 }: { items: CategoryItem[]; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  return (
    <ul className="cat-grid">
      {items.map((item) => (
        <li key={item.slug} className="cat-card">
          <Link href={item.href} className="cat-card__media" tabIndex={-1} aria-hidden>
            {item.image ? (
              <Image
                src={item.image.src}
                alt=""
                width={item.image.width ?? 960}
                height={item.image.height ?? 600}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className={item.image.fit === "contain" ? "is-contain" : undefined}
                style={item.image.position ? { objectPosition: item.image.position } : undefined}
              />
            ) : (
              <BayArt kind={item.drawing} />
            )}
          </Link>
          <div className="cat-card__body">
            <p className="cat-card__kicker">{item.kicker}</p>
            <Heading className="cat-card__title">
              <Link href={item.href}>{item.name}</Link>
            </Heading>
            <p className="cat-card__summary">{item.summary}</p>
            {item.facts.length > 0 ? (
              <dl className="cat-card__facts">
                {item.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <div className="cat-card__actions">
              <Link href={item.href} className="pdp-btn pdp-btn--primary">
                {item.cta}
                <ArrowRight size={16} aria-hidden />
              </Link>
              <AddToBomButton productId={item.slug} sku={item.sku} name={item.name} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

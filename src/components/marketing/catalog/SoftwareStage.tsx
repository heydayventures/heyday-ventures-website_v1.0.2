import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog";
import { proofFor } from "@/lib/proof";
import { AddToBomButton } from "./AddToBomButton";
import { Breadcrumbs } from "./Breadcrumbs";
import { SoftwareScreens } from "./SoftwareScreens";
import { ConnectsToSection } from "./pdp/ConnectsToSection";
import { softwarePath } from "./pdp/signal-paths";


export function demoHref(name: string) {
  return `/contact?topic=demo&product=${encodeURIComponent(name)}`;
}

/** Book a demo (primary) and Add to quote (secondary). */
function SoftwareActions({ product }: { product: CatalogProduct }) {
  return (
    <div className="pdp-actions">
      <Link href={demoHref(product.name)} className="pdp-btn pdp-btn--primary">
        <CalendarCheck size={16} aria-hidden />
        Book a demo
      </Link>
      <span className="pdp-actions__secondary">
        <AddToBomButton productId={product.slug} sku={product.sku} name={product.name} />
      </span>
    </div>
  );
}

export function SoftwareStage({ product }: { product: CatalogProduct }) {
  const { caseStudy } = proofFor(product.slug);

  return (
    <div className="pdp">
      <Breadcrumbs
        className="site-shell pt-24 sm:pt-28"
        items={[
          { label: "Products", href: "/products" },
          { label: "Software", href: "/products/software" },
          { label: product.name, href: `/products/${product.slug}` },
        ]}
      />
      <section className="site-shell pdp-soft-hero" aria-labelledby="soft-title">
        <p className="type-kicker text-xs text-accent">Software</p>
        <h1 id="soft-title" className="pdp-title">
          {product.name}
        </h1>
        <p className="pdp-summary sm:text-lg">{product.summary}</p>
        <SoftwareActions product={product} />
      </section>

      <SoftwareScreens slug={product.slug} productName={product.name} />

      {softwarePath(product) ? (
        <div className="site-shell pdp-body">
          <ConnectsToSection
            steps={softwarePath(product) ?? []}
            lead={`What feeds ${product.name} and where its data goes next.`}
          />
        </div>
      ) : null}

      {caseStudy ? (
        <div className="site-shell pdp-body">
          <section className="pdp-section pdp-case" aria-labelledby="case-title">
            <p className="type-kicker text-xs text-accent">Case study</p>
            <h2 id="case-title" className="pdp-h2">
              {caseStudy.plant} · {caseStudy.size}
            </h2>
            <p className="pdp-lead">{caseStudy.outcome}</p>
            {caseStudy.href ? <Link href={caseStudy.href}>Read the case study</Link> : null}
          </section>
        </div>
      ) : null}

      <div className="pdp-mobilebar" role="region" aria-label={`${product.name} actions`}>
        <Link href={demoHref(product.name)} className="pdp-btn pdp-btn--primary">
          Book a demo
        </Link>
        <AddToBomButton productId={product.slug} sku={product.sku} name={product.name} variant="primary" />
      </div>
    </div>
  );
}

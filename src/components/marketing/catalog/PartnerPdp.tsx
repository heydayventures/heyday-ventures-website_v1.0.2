import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Breadcrumbs } from "./Breadcrumbs";
import { silhouetteFor } from "./ProductArt";
import { ProductGallery } from "./pdp/ProductGallery";
import { MobileActionBar, ProductActions } from "./pdp/ProductActions";
import { DownloadsList } from "./pdp/DownloadsList";
import { SpecTable } from "./pdp/SpecTable";
import { RelatedProducts } from "./pdp/RelatedProducts";
import { pendingSpecs, specGroups, specsAsTsv } from "./pdp/specs";
import { JsonLd } from "@/components/marketing/JsonLd";
import type { CatalogProduct } from "@/lib/catalog";
import { PARTNER_CONTENT } from "@/lib/partner-content";
import { productGallery } from "@/lib/product-images";
import { getSiteUrl } from "@/lib/site";
import "./PartnerDetails.css";

/**
 * Partner device detail page, laid out like the sensor pages: gallery and
 * key figures, a section bar, then features, how it works, specifications,
 * uses, downloads and the other partner devices.
 */
export function PartnerPdp({
  product,
  siblings,
}: {
  product: CatalogProduct;
  siblings: CatalogProduct[];
}) {
  const content = PARTNER_CONTENT[product.slug];
  const groups = specGroups(product);
  const tsv = specsAsTsv(product, groups);
  const images = productGallery(product.slug);
  const href = `/products/${product.slug}`;
  const others = siblings.filter((item) => item.slug !== product.slug && item.published);


  const base = getSiteUrl();

  return (
    <article className="pdp">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: content?.fullName ?? product.name,
          sku: product.sku,
          description: product.summary,
          brand: { "@type": "Brand", name: product.manufacturer },
          category: content?.kind ?? "Partner device",
          url: `${base}${href}`,
          ...(images[0] ? { image: `${base}${images[0].src}` } : {}),
        }}
      />
      <Breadcrumbs
        className="site-shell pt-24 sm:pt-28"
        items={[
          { label: "Products", href: "/products" },
          { label: "Partner devices", href: "/products/partner-devices" },
          { label: product.name, href },
        ]}
      />

      <section className="site-shell pdp-hero" aria-labelledby="pdp-title">
        <ProductGallery
          images={images}
          name={product.name}
          drawing={silhouetteFor(product.subDiscipline, product.categorySlug)}
        />
        <div className="pdp-hero__info">
          <ul className="pdp-tags" aria-label="About this product">
            <li>{product.manufacturer}</li>
            <li>Partner</li>
            {content ? (
              <li>
                <Link href="/products/partner-devices">{content.kind}</Link>
              </li>
            ) : null}
          </ul>
          <h1 id="pdp-title" className="pdp-title">
            {product.name}
          </h1>
          <p className="pdp-sku">{content?.fullName ?? `SKU ${product.sku}`}</p>
          <p className="pdp-summary">{product.summary}</p>
          {content ? (
            <dl className="pdp-keyspecs">
              {content.headline.map((spec) => (
                <div key={spec.label}>
                  <dd>{spec.value}</dd>
                  <dt>{spec.label}</dt>
                </div>
              ))}
            </dl>
          ) : null}
          <ProductActions
            slug={product.slug}
            sku={product.sku}
            name={product.name}
            datasheetUrl={product.datasheetUrl}
          />
          <p className="pdp-actions__note">
            Supplied and supported in India by Heyday Ventures, authorised distributor for {product.manufacturer}.{" "}
            <Link href={`/contact?topic=demo&product=${encodeURIComponent(product.name)}`}>Book a demo</Link>
          </p>
        </div>
      </section>

      <div className="site-shell pdp-body">
        {content ? (
          <section id="overview" className="pdp-section">
            <h2 className="pdp-h2">Overview</h2>
            <p className="pdp-lead pd-lead-wide">{content.overview}</p>
            <ul className="pd-features">
              {content.features.map((feature) => (
                <li key={feature.title}>
                  <span className="pd-features__tick" aria-hidden>
                    <Check size={15} />
                  </span>
                  <div>
                    <h3>{feature.title}</h3>
                    <p>{feature.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {content?.howItWorks ? (
          <section id="how-it-works" className="pdp-section">
            <h2 className="pdp-h2">How it works</h2>
            <ol className="pd-how">
              {content.howItWorks.map((step, index) => (
                <li key={step}>
                  <span aria-hidden>{String(index + 1).padStart(2, "0")}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <section id="specifications" className="pdp-section">
          <SpecTable groups={groups} tsv={tsv} modelName={product.name} pending={pendingSpecs(product)} />
        </section>

        {content ? (
          <section id="applications" className="pdp-section pd-apps">
            <div>
              <h2 className="pdp-h2">Applications</h2>
              <p className="pdp-lead">Where teams put the {product.name} to work.</p>
              <ul>
                {content.applications.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <aside className="pd-cta">
              <p className="pd-cta__title">Planning a project with it?</p>
              <p className="pd-cta__body">
                Tell us about your site and we will send the full datasheet, pricing and a demo slot.
              </p>
              <Link
                href={`/contact?topic=datasheet&product=${encodeURIComponent(content.fullName)}`}
                className="pd-cta__btn"
              >
                Talk to us <ArrowRight size={15} aria-hidden />
              </Link>
            </aside>
          </section>
        ) : null}

        <section id="downloads" className="pdp-section">
          <h2 className="pdp-h2">Downloads</h2>
          <p className="pdp-lead">Documents for design reviews and tenders.</p>
          <DownloadsList
            name={product.name}
            manufacturer={product.manufacturer}
            datasheetUrl={product.datasheetUrl}
            tsv={tsv}
            specCount={groups.reduce((sum, group) => sum + group.rows.length, 0)}
          />
        </section>

        {others.length > 0 ? (
          <section id="related" className="pdp-section">
            <h2 className="pdp-h2">Other partner devices</h2>
            <RelatedProducts current={product} candidates={others} sameDiscipline={false} />
          </section>
        ) : null}
      </div>

      <MobileActionBar slug={product.slug} sku={product.sku} name={product.name} datasheetUrl={product.datasheetUrl} />
    </article>
  );
}

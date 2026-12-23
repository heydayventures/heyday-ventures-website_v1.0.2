import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/marketing/catalog/Breadcrumbs";
import { WeatherScene } from "@/components/marketing/catalog/WeatherScene";
import { silhouetteFor } from "@/components/marketing/catalog/ProductArt";
import { ConnectsTo } from "@/components/marketing/catalog/pdp/ConnectsTo";
import { ProductGallery } from "@/components/marketing/catalog/pdp/ProductGallery";
import { MobileActionBar, ProductActions } from "@/components/marketing/catalog/pdp/ProductActions";
import { DownloadsList } from "@/components/marketing/catalog/pdp/DownloadsList";
import { SpecTable } from "@/components/marketing/catalog/pdp/SpecTable";
import { RelatedProducts } from "@/components/marketing/catalog/pdp/RelatedProducts";
import {
  keySpecs,
  pendingSpecs,
  specGroups,
} from "@/components/marketing/catalog/pdp/specs";
import {
  DISCIPLINE_LABEL,
  isSensor,
  sensorDisciplineHref,
  staticCatalog,
} from "@/lib/catalog";
import { getCatalogProduct } from "@/lib/catalog-server";
import { productGallery } from "@/lib/product-images";
import { getSiteUrl } from "@/lib/site";
import "@/components/marketing/catalog/Catalog.css";
import "@/components/marketing/catalog/pdp/pdp.css";

/** What each measurement's sensor is called in search titles. */
const SENSOR_NOUN: Record<string, string> = {
  pyranometer: "pyranometer",
  dhi: "DHI pyranometer",
  dni: "DNI pyrheliometer",
  "cloud-cover": "cloud cover sensor",
  rain: "rain gauge",
  "module-temp": "module temperature sensor",
  "ambient-temp": "ambient temperature and humidity sensor",
  soiling: "soiling sensor",
  wind: "anemometer",
};

/** Disciplines the station drawing can light up (module temperature has no instrument there). */
const ON_STATION = new Set(["pyranometer", "dhi", "dni", "rain", "ambient-temp", "soiling", "cloud-cover"]);

export function generateStaticParams() {
  const wms = staticCatalog().categories.find((category) => category.slug === "weather-monitoring-station");
  return (wms?.products ?? []).filter((product) => product.published).map((product) => ({ slug: product.slug }));
}

async function loadSensor(slug: string) {
  const found = await getCatalogProduct(slug);
  if (!found || !isSensor(found.product)) return null;
  return found;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const found = await loadSensor(slug);
  if (!found) return { title: "Sensor" };
  const { product } = found;
  const photo = productGallery(product.slug)[0];
  return buildMetadata({
    // Keep titles near 60 characters: drop the maker for long model names.
    title:
      product.name.length > 24
        ? `${product.name} ${SENSOR_NOUN[product.subDiscipline] ?? "sensor"}`
        : `${product.name} ${product.manufacturer} ${SENSOR_NOUN[product.subDiscipline] ?? "sensor"}`,
    description: `${product.summary} Supplied and supported in India by Heyday Ventures.`,
    path: `/products/sensors/${product.slug}`,
    image: photo ? { url: photo.src, alt: photo.alt } : undefined,
  });
}

export default async function SensorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const found = await loadSensor(slug);
  if (!found) notFound();
  const { product, category } = found;
  /** Drives the breadcrumb, tag, station highlight and back link ("dhi" products light the DHI). */
  const disciplineId = product.subDiscipline;

  const groups = specGroups(product);
  const pending = pendingSpecs(product);
  const headline = keySpecs(product);
  const images = productGallery(product.slug);
  const discipline = DISCIPLINE_LABEL[disciplineId] ?? "Sensors";
  const onStation = ON_STATION.has(disciplineId);
  // Related = other sensors for the same measurement (a rain gauge never lists pyranometers).
  const siblings = category.products.filter(
    (item) => item.slug !== product.slug && item.published && item.subDiscipline === product.subDiscipline,
  );


  const base = getSiteUrl();
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.summary,
    brand: { "@type": "Brand", name: product.manufacturer },
    category: discipline,
    url: `${base}/products/sensors/${product.slug}`,
    ...(images[0] ? { image: `${base}${images[0].src}` } : {}),
  };

  return (
    <article className="pdp">
      <Breadcrumbs
        className="site-shell pt-24 sm:pt-28"
        items={[
          { label: "Products", href: "/products" },
          { label: "Weather station", href: "/products/weather-monitoring-station" },
          { label: discipline, href: sensorDisciplineHref(disciplineId) },
          { label: product.name, href: `/products/sensors/${product.slug}` },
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
            <li className={product.isInHouse ? "is-house" : undefined}>
              {product.isInHouse ? "In-house" : "Partner"}
            </li>
          </ul>
          <h1 id="pdp-title" className="pdp-title">
            {product.name}
          </h1>
          {product.sku !== product.name ? <p className="pdp-sku">SKU {product.sku}</p> : null}
          <p className="pdp-summary">{product.summary}</p>
          {headline.length > 0 ? (
            <dl className="pdp-keyspecs">
              {headline.map((spec) => (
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
            Pricing comes with your quote. Add the sensors and logger you need, then send one request.
          </p>
        </div>
      </section>

      <div className="site-shell pdp-body">
        <section id="specifications" className="pdp-section">
          <SpecTable
            groups={groups}
            modelName={product.name}
            pending={pending}
          />
        </section>

        <section id="connects-to" className="pdp-section">
          <h2 className="pdp-h2">Connects to</h2>
          <p className="pdp-lead">How a reading from the {product.name} reaches your dashboards.</p>
          <ConnectsTo product={product} />
        </section>

        {onStation ? (
          <section id="on-the-station" className="pdp-section">
            <h2 className="pdp-h2">On the station</h2>
            <p className="pdp-lead">
              Where the {product.name} sits on a Heyday weather station.{" "}
              <Link href="/products/weather-monitoring-station">Open the full station</Link>
            </p>
            <div className="pdp-station">
              <WeatherScene activeDiscipline={disciplineId} activeLabel={product.name} />
            </div>
          </section>
        ) : null}

        <section id="downloads" className="pdp-section">
          <h2 className="pdp-h2">Downloads</h2>
          <p className="pdp-lead">Documents for design reviews and tenders.</p>
          <DownloadsList
            name={product.name}
            manufacturer={product.manufacturer}
            datasheetUrl={product.datasheetUrl}
          />
        </section>

        {siblings.length > 0 ? (
          <section id="related" className="pdp-section">
            <h2 className="pdp-h2">Related sensors</h2>
            <RelatedProducts current={product} candidates={siblings} />
          </section>
        ) : null}
      </div>

      <MobileActionBar
        slug={product.slug}
        sku={product.sku}
        name={product.name}
        datasheetUrl={product.datasheetUrl}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd).replace(/</g, "\\u003c") }}
      />
    </article>
  );
}

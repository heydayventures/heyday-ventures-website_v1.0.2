import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  catalogProductHref,
  DISCIPLINE_LABEL,
  sensorDisciplineHref,
  type CatalogCategory,
  type CatalogProduct,
} from "@/lib/catalog";
import { BayArt } from "./ProductArt";

type Category = CatalogCategory & { products: CatalogProduct[] };

type Group = {
  slug: string;
  title: string;
  line: string;
  detail: string;
  cta: { label: string; href: string };
  links: { label: string; href: string }[];
  image: { src: string; alt: string } | null;
};

const PUBLISHED = (products: CatalogProduct[]) => products.filter((product) => product.published);

/** Each group's copy and links, built from what the catalog actually holds. */
function groupsFrom(categories: Category[]): Group[] {
  const find = (slug: string) => PUBLISHED(categories.find((c) => c.slug === slug)?.products ?? []);
  const sensors = find("weather-monitoring-station");
  const loggers = find("dataloggers");
  const software = find("software");
  const partners = find("partner-instruments");
  const makers = [...new Set(sensors.map((p) => p.manufacturer))];
  const disciplines = [...new Set(sensors.map((p) => p.subDiscipline))].filter((d) => DISCIPLINE_LABEL[d]);

  return [
    {
      slug: "weather-monitoring-station",
      title: "Weather sensors",
      line: "Irradiance, temperature, rain and soiling sensors for one station mast.",
      detail: `${sensors.length} sensors from ${makers.join(", ")}, laid out on an interactive station drawing. Pick by discipline, compare specs side by side, and add a whole kit to your quote in one click.`,
      cta: { label: "Open the weather station", href: "/products/weather-monitoring-station" },
      links: disciplines.map((d) => ({ label: DISCIPLINE_LABEL[d], href: sensorDisciplineHref(d) })),
      image: { src: "/hero/hero-weather-poster.jpg", alt: "Weather monitoring station on a solar plant" },
    },
    {
      slug: "dataloggers",
      title: "Dataloggers",
      line: "Heyday loggers that read every sensor and send the data on.",
      detail:
        "In-house loggers with isolated RS-485 ports, analog inputs on the Pro with Analog, Ethernet or 4G uplink and local store-and-forward, so readings survive a dropped link. A three-question helper points to the right model.",
      cta: { label: "See all dataloggers", href: "/products/dataloggers" },
      links: loggers.map((p) => ({ label: p.name, href: catalogProductHref(p) })),
      image: null,
    },
    {
      slug: "software",
      title: "Software",
      line: "Plant, fleet, energy and storage software on one stack.",
      detail:
        "SUN-SCADA runs a single plant, CMS watches a fleet from one desk, EMS dispatches generation, load and storage, BESS supervises batteries, and the mobile apps put alarms in the field team's hands.",
      cta: { label: "See all platforms", href: "/products/software" },
      links: software.map((p) => ({ label: p.sku.length <= 12 ? p.sku : p.name, href: catalogProductHref(p) })),
      image: { src: "/products/software/scada-01-live-kpis.webp", alt: "SUN-SCADA plant overview with live KPIs" },
    },
    {
      slug: "partner-instruments",
      title: "Partner devices",
      line: "Specialist instruments from partner OEMs, supplied with the Heyday stack.",
      detail: partners.map((p) => p.summary).join(" "),
      cta: { label: "See partner devices", href: "/products/partner-devices" },
      links: partners.map((p) => ({ label: p.name, href: catalogProductHref(p) })),
      image: { src: "/products/reuniwatt-sky-insight.webp", alt: "Reuniwatt Sky InSight all-sky imager" },
    },
  ];
}

/**
 * The products hub: four groups stacked as cards. Each shows its name, one
 * line and a count; hovering (or focusing) a card opens the detail paragraph
 * and the links into its pages. On touch screens the details are always open.
 */
export function HubGroups({ categories }: { categories: Category[] }) {
  const groups = groupsFrom(categories);
  const count = (slug: string) => PUBLISHED(categories.find((c) => c.slug === slug)?.products ?? []).length;

  return (
    <ol className="hub-groups" aria-label="Product groups">
      {groups.map((group, index) => (
        <li key={group.slug} id={group.slug === "partner-instruments" ? "partner" : group.slug} className="hub-group">
          <div className="hub-group__index" aria-hidden>
            {String(index + 1).padStart(2, "0")}
          </div>
          <div className="hub-group__body">
            <div className="hub-group__head">
              <h2>
                <Link href={group.cta.href} className="hub-group__title">
                  {group.title}
                </Link>
              </h2>
              <span className="hub-group__count">
                {count(group.slug)} {count(group.slug) === 1 ? "product" : "products"}
              </span>
            </div>
            <p className="hub-group__line">{group.line}</p>
            <div className="hub-group__more">
              <div>
                <p className="hub-group__detail">{group.detail}</p>
                {group.links.length > 0 ? (
                  <ul className="hub-group__links" aria-label={`${group.title} pages`}>
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href}>{link.label}</Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <Link href={group.cta.href} className="pdp-btn pdp-btn--primary hub-group__cta">
                  {group.cta.label}
                  <ArrowRight size={16} aria-hidden />
                </Link>
              </div>
            </div>
          </div>
          <div
            className={group.slug === "partner-instruments" ? "hub-group__media hub-group__media--contain" : "hub-group__media"}
            aria-hidden
          >
            {group.image ? (
              <Image src={group.image.src} alt="" width={640} height={400} sizes="(min-width: 1024px) 30vw, 100vw" />
            ) : (
              <BayArt kind="logger" />
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

import Link from "next/link";
import type { CatalogProduct } from "@/lib/catalog";
import { AddToBomButton } from "./AddToBomButton";
import { BomToggle } from "./BomToggle";
import { ProtocolBadges } from "./ProtocolBadges";
import { ScrollStack } from "@/components/motion/ScrollStack";
import { SplitText } from "@/components/motion/SplitText";
import { SoftwareScreens } from "./SoftwareScreens";

const ROLES: Record<string, readonly string[]> = {
  "sun-scada": ["Plant operator", "PPC engineer", "String technician"],
  cms: ["Fleet operator", "Alarm desk", "Asset manager"],
  ems: ["Dispatcher", "Scheduler", "Forecast desk"],
  bess: ["Storage operator", "Thermal technician", "Peak-shaving desk"],
  "mobile-apps": ["Field technician"],
};

export function SoftwareStage({ product }: { product: CatalogProduct }) {
  const deployment = product.specs.Deployment?.split(" / ").map((item) => item.trim()).filter(Boolean) ?? [];
  const roles = ROLES[product.slug] ?? ["Operator"];
  const specRows = Object.entries(product.specs).filter(([key]) => key !== "Deployment");

  return (
    <>
      <section className="site-shell pb-2 pt-28 sm:pt-32">
        <p className="type-kicker text-xs text-accent">Software</p>
        <SplitText
          text={product.name}
          className="mt-4 max-w-4xl font-display text-[clamp(2.1rem,5vw,3.5rem)] font-semibold leading-[0.98] tracking-tight text-text"
        />
        <p className="mt-5 max-w-2xl text-base text-text-muted sm:text-lg">{product.summary}</p>

        <div className="catalog-logger__switch">
          <Link href="/products" scroll={false} className="catalog-chip">
            ← All products
          </Link>
          <BomToggle />
        </div>
      </section>

      <SoftwareScreens slug={product.slug} productName={product.name} />

      <div className="site-shell pb-16">
        <ScrollStack className="catalog-block-stack" topOffset={7} stagger={1.3} scaleStep={0.03}>
          <section className="catalog-block catalog-block--card" aria-labelledby="protocol-title">
            <h2 id="protocol-title">Protocols</h2>
            <ProtocolBadges badges={product.protocolBadges} />
            {product.protocolBadges.length === 0 ? (
              <p className="catalog-empty">No protocol badges on this platform.</p>
            ) : null}
          </section>

          <section className="catalog-block catalog-block--card" aria-labelledby="roles-title">
            <h2 id="roles-title">Roles</h2>
            <ul className="catalog-roles">
              {roles.map((role) => (
                <li key={role}>{role}</li>
              ))}
            </ul>
          </section>

          {deployment.length > 0 ? (
            <section className="catalog-block catalog-block--card" aria-labelledby="deploy-title">
              <h2 id="deploy-title">Deployment</h2>
              <ul className="catalog-modes">
                {deployment.map((mode) => (
                  <li key={mode}>{mode}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {specRows.length > 0 ? (
            <section className="catalog-block catalog-block--card" aria-labelledby="soft-spec-title">
              <h2 id="soft-spec-title">Specs</h2>
              <dl className="catalog-specs">
                {specRows.map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </ScrollStack>

        <div className="catalog-card__actions">
          <AddToBomButton productId={product.slug} sku={product.sku} name={product.name} />
        </div>
      </div>
    </>
  );
}

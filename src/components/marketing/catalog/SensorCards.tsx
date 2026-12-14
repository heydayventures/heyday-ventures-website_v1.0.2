import Image from "next/image";
import Link from "next/link";
import { productImage } from "@/lib/product-images";
import { catalogProductHref, type CatalogProduct } from "@/lib/catalog";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { AddToBomButton } from "./AddToBomButton";
import { PhotoComingSoon } from "./PhotoComingSoon";
import { ProtocolBadges } from "./ProtocolBadges";

/** Photo cards for one measurement's sensors, each linking to its detail page. */
export function SensorCards({ products }: { products: CatalogProduct[] }) {
  return (
    <ul className="catalog-sensors">
      {products.map((product) => {
        const photo = productImage(product.slug);
        const href = catalogProductHref(product);
        return (
          <li key={product.slug}>
            <div className="catalog-grid__cell">
              <SpotlightCard>
                <div className="catalog-card">
                  {photo ? (
                    <div className="catalog-card__photo">
                      <Image src={photo.src} alt={photo.alt} width={960} height={600} sizes="(min-width: 800px) 50vw, 100vw" />
                    </div>
                  ) : (
                    <div className="catalog-card__photo catalog-card__photo--soon">
                      <PhotoComingSoon />
                    </div>
                  )}
                  <p className="catalog-card__sku">{product.sku}</p>
                  <h3>
                    <Link href={href} className="catalog-card__title-link">
                      {product.name}
                    </Link>
                  </h3>
                  <p className="catalog-card__oem">{product.manufacturer}</p>
                  <p className="catalog-card__summary">{product.summary}</p>
                  <ProtocolBadges badges={product.protocolBadges} />
                  <div className="catalog-card__actions">
                    <Link href={href} className="catalog-chip">
                      See details
                    </Link>
                    <AddToBomButton productId={product.slug} sku={product.sku} name={product.name} />
                  </div>
                </div>
              </SpotlightCard>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

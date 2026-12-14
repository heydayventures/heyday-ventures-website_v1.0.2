import Image from "next/image";
import Link from "next/link";
import { catalogProductHref, DISCIPLINE_LABEL, type CatalogProduct } from "@/lib/catalog";
import { productImage } from "@/lib/product-images";
import { BayArt, silhouetteFor } from "../ProductArt";
import { AddToBomButton } from "../AddToBomButton";
import { keySpecs } from "./specs";

/** Other products (for the same measurement unless told otherwise), four at most. */
export function RelatedProducts({
  current,
  candidates,
  sameDiscipline = true,
}: {
  current: CatalogProduct;
  candidates: CatalogProduct[];
  sameDiscipline?: boolean;
}) {
  const picks = candidates
    .filter((item) => item.slug !== current.slug && (!sameDiscipline || item.subDiscipline === current.subDiscipline))
    .slice(0, 4);

  return (
    <ul className="pdp-related">
      {picks.map((item) => {
        const photo = productImage(item.slug);
        const spec = keySpecs(item)[0];
        return (
          <li key={item.slug} className="pdp-related__card">
            <Link href={catalogProductHref(item)} className="pdp-related__link">
              <span className="pdp-related__media">
                {photo ? (
                  <Image src={photo.src} alt="" width={320} height={200} sizes="240px" />
                ) : (
                  <BayArt kind={silhouetteFor(item.subDiscipline, item.categorySlug)} />
                )}
              </span>
              <span className="pdp-related__oem">
                {item.manufacturer} · {DISCIPLINE_LABEL[item.subDiscipline] ?? item.subDiscipline}
              </span>
              <strong>{item.name}</strong>
              {spec ? (
                <span className="pdp-related__spec">
                  {spec.label}: {spec.value}
                </span>
              ) : null}
            </Link>
            <div className="pdp-related__actions">
              <AddToBomButton productId={item.slug} sku={item.sku} name={item.name} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

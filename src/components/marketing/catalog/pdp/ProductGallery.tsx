"use client";

import Image from "next/image";
import { useState } from "react";
import { Camera } from "lucide-react";
import type { ProductImage } from "@/lib/product-images";
import { BayArt, type Silhouette } from "../ProductArt";

/**
 * Photo gallery that degrades gracefully: several angles with thumbnails,
 * one photo on its own, or the product's technical line drawing.
 */
export function ProductGallery({
  images,
  name,
  drawing,
}: {
  images: ProductImage[];
  name: string;
  drawing: Silhouette;
}) {
  const [index, setIndex] = useState(0);
  const current = images[index];

  if (!current) {
    return (
      <figure className="pdp-gallery pdp-gallery--drawing">
        <div className="pdp-gallery__stage" role="img" aria-label={`Technical drawing of the ${name}`}>
          <BayArt kind={drawing} />
        </div>
        <figcaption className="pdp-gallery__credit">Technical drawing · photo coming soon</figcaption>
      </figure>
    );
  }

  return (
    <figure className="pdp-gallery">
      <div className="pdp-gallery__stage">
        <Image
          key={current.src}
          src={current.src}
          alt={current.alt}
          width={current.width ?? 960}
          height={current.height ?? 600}
          priority={index === 0}
          sizes="(min-width: 1024px) 40vw, 100vw"
          className={current.fit === "contain" ? "pdp-gallery__img pdp-gallery__img--contain" : "pdp-gallery__img"}
          style={current.position ? { objectPosition: current.position } : undefined}
        />
      </div>
      {images.length > 1 ? (
        <div className="pdp-gallery__thumbs" role="group" aria-label={`${name} photos`}>
          {images.map((image, i) => (
            <button
              key={image.src}
              type="button"
              className="pdp-gallery__thumb"
              aria-pressed={i === index}
              aria-label={`Show photo ${i + 1}: ${image.alt}`}
              onClick={() => setIndex(i)}
            >
              <Image src={image.src} alt="" width={120} height={75} sizes="120px" />
            </button>
          ))}
        </div>
      ) : null}
      <figcaption className="pdp-gallery__credit">
        <Camera size={11} aria-hidden />
        <span className="sr-only">Photo: </span>
        {current.credit}
      </figcaption>
    </figure>
  );
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { CATALOG_PRODUCTS } from "@/lib/catalog";
import { PRODUCT_GALLERY, PRODUCT_IMAGES } from "@/lib/product-images";
import { INSTRUMENT_CONTENT } from "@/lib/instrument-content";
import { WMS_MEASUREMENTS } from "@/lib/wms-measurements";
import { ABOUT_LEADERS } from "@/lib/about";

const publicFile = (src: string) => path.join(process.cwd(), "public", src);

test("every product photo exists in public/", () => {
  const images = [...Object.values(PRODUCT_IMAGES), ...Object.values(PRODUCT_GALLERY).flat()];
  for (const image of images) assert.ok(existsSync(publicFile(image.src)), `missing ${image.src}`);
});

test("every leadership portrait exists in public/", () => {
  for (const leader of ABOUT_LEADERS) assert.ok(existsSync(publicFile(leader.photo)), `missing ${leader.photo}`);
});

test("photos and instrument content only reference real products", () => {
  const slugs = new Set(CATALOG_PRODUCTS.map((p) => p.slug));
  for (const slug of [...Object.keys(PRODUCT_IMAGES), ...Object.keys(INSTRUMENT_CONTENT)]) {
    assert.ok(slugs.has(slug), `${slug} is not in the catalog`);
  }
});

test("catalog slugs and SKUs are unique", () => {
  const slugs = CATALOG_PRODUCTS.map((p) => p.slug);
  const skus = CATALOG_PRODUCTS.map((p) => p.sku);
  assert.equal(new Set(slugs).size, slugs.length, "duplicate slug");
  assert.equal(new Set(skus).size, skus.length, "duplicate SKU");
});

test("every weather-station sensor belongs to a listed measurement", () => {
  const ids = new Set(WMS_MEASUREMENTS.map((m) => m.id));
  for (const product of CATALOG_PRODUCTS.filter((p) => p.categorySlug === "weather-monitoring-station")) {
    assert.ok(ids.has(product.subDiscipline as never), `${product.slug}: ${product.subDiscipline}`);
  }
});

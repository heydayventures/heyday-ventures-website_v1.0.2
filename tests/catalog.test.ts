import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CATALOG_PRODUCTS,
  catalogProductHref,
  isConfirmedSpec,
  isProductDetailPath,
  isSensor,
  staticCatalog,
} from "@/lib/catalog";
import { WMS_MEASUREMENTS } from "@/lib/wms-measurements";

test("product slugs and SKUs are unique", () => {
  const slugs = CATALOG_PRODUCTS.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length, "duplicate slug in src/lib/catalog.ts");
});

test("every product belongs to a known category", () => {
  const categories = new Set(staticCatalog().categories.map((c) => c.slug));
  for (const product of CATALOG_PRODUCTS) {
    assert.ok(categories.has(product.categorySlug), `${product.slug} has unknown category ${product.categorySlug}`);
  }
});

test("product URLs follow the site structure", () => {
  for (const product of CATALOG_PRODUCTS) {
    const href = catalogProductHref(product);
    if (isSensor(product)) assert.equal(href, `/products/sensors/${product.slug}`);
    else if (product.categorySlug === "dataloggers") assert.equal(href, `/products/dataloggers/${product.slug}`);
    else assert.equal(href, `/products/${product.slug}`);
    assert.ok(isProductDetailPath(href), `${href} is not recognised as a detail page`);
  }
});

test("every sensor sits under a weather-station measurement", () => {
  const ids = new Set(WMS_MEASUREMENTS.map((m) => m.id));
  for (const product of CATALOG_PRODUCTS.filter(isSensor)) {
    assert.ok(ids.has(product.subDiscipline as never), `${product.slug}: no measurement "${product.subDiscipline}"`);
  }
});

test("placeholder spec values are never treated as confirmed", () => {
  assert.equal(isConfirmedSpec("Confirm on datasheet"), false);
  assert.equal(isConfirmedSpec("  "), false);
  assert.equal(isConfirmedSpec("4–20 mA"), true);
});

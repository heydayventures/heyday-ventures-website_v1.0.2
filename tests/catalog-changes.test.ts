import { test } from "node:test";
import assert from "node:assert/strict";
import { CATALOG_PRODUCTS } from "@/lib/catalog";
import { DISCONTINUED_PRODUCT_SLUGS, isHiddenProduct } from "@/lib/product-visibility";
import { SOLUTION_KITS, STATION_KITS } from "@/lib/station-kits";

/** Owner changes of 22 December 2026. */

test("discontinued products are gone from the catalog and kits, and hidden if still in the database", () => {
  for (const slug of DISCONTINUED_PRODUCT_SLUGS) {
    assert.ok(!CATALOG_PRODUCTS.some((p) => p.slug === slug), `${slug} is still in catalog.ts`);
    assert.ok(isHiddenProduct(slug), `${slug} would still show from the database`);
    for (const kit of [...STATION_KITS, ...SOLUTION_KITS]) {
      assert.ok(!kit.items.some((item) => item.slug === slug), `${kit.id} still lists ${slug}`);
    }
  }
});

test("HS-DL loggers and Solar Forecasting carry their new names", () => {
  const name = (slug: string) => CATALOG_PRODUCTS.find((p) => p.slug === slug)?.name;
  assert.equal(name("hs-dl-330"), "HS-DL 4X RS485");
  assert.equal(name("hs-dl-370-pro"), "HS-DL Pro");
  assert.equal(name("hs-dl-370-pro-analog"), "HS-DL Pro with Analog");
  assert.equal(name("sky-forecast"), "Solar Forecasting");
  assert.ok(!CATALOG_PRODUCTS.some((p) => /Sky InSight|370 Pro|330 4X/.test(`${p.name} ${p.sku} ${p.summary}`)));
});

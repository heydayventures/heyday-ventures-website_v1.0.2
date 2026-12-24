import test from "node:test";
import assert from "node:assert/strict";
import { CATEGORY_PAGE, catalogProductHref, isSensor, staticCatalog } from "@/lib/catalog";
import { isKnownProductPath } from "@/lib/product-routes";
import { PRODUCT_MENU } from "@/lib/site-nav";

const path = (href: string) => href.split(/[?#]/)[0];

test("every product page the site links to is a known path", () => {
  for (const category of staticCatalog().categories) {
    for (const product of category.products) {
      if (isSensor(product) && !product.published) continue;
      const href = catalogProductHref(product);
      assert.ok(isKnownProductPath(href), href);
    }
  }
  for (const href of Object.values(CATEGORY_PAGE)) assert.ok(isKnownProductPath(href), href);
  for (const section of PRODUCT_MENU) {
    for (const group of section.groups) {
      for (const item of [group, ...group.items]) {
        if (item.href.startsWith("/products")) assert.ok(isKnownProductPath(path(item.href)), item.href);
      }
    }
  }
  for (const href of ["/products", "/products/", "/products/sensors", "/products/compare", "/products/heysense"]) {
    assert.ok(isKnownProductPath(href), href);
  }
});

test("made-up product URLs are not known paths", () => {
  for (const href of [
    "/products/not-a-real-product",
    "/products/sensors/not-a-sensor",
    "/products/dataloggers/not-a-logger",
    "/products/sun-scada/extra",
    "/products/sensors/a/b",
  ]) {
    assert.equal(isKnownProductPath(href), false, href);
  }
});

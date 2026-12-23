import { test } from "node:test";
import assert from "node:assert/strict";
import { CATALOG_PRODUCTS, staticCatalog } from "@/lib/catalog";
import { HIDDEN_PRODUCT_SLUGS, isHiddenProductHref } from "@/lib/product-visibility";
import { PRODUCTS, PRODUCT_NAV } from "@/lib/products";
import { INDUSTRIES, PRODUCT_MENU } from "@/lib/site-nav";

test("hidden products stay in the source catalog but not in what the site shows", () => {
  for (const slug of HIDDEN_PRODUCT_SLUGS) {
    assert.ok(CATALOG_PRODUCTS.some((p) => p.slug === slug), `${slug} should be kept in code`);
    const shown = staticCatalog().categories.flatMap((c) => c.products.map((p) => p.slug));
    assert.ok(!shown.includes(slug), `${slug} is still shown`);
    assert.ok(!PRODUCTS.some((p) => p.slug === slug));
  }
});

test("no menu links to a hidden product", () => {
  const hrefs = [
    ...PRODUCT_NAV.flatMap((item) => [item.href ?? "", ...(item.children ?? []).map((c) => c.href ?? "")]),
    ...PRODUCT_MENU.flatMap((s) => s.groups.flatMap((g) => g.items.map((i) => i.href))),
    ...INDUSTRIES.flatMap((i) => i.products.map((p) => p.href)),
  ];
  assert.ok(!hrefs.some(isHiddenProductHref), hrefs.filter(isHiddenProductHref).join(", "));
});

test("Heysense is listed as an in-house brand with products", () => {
  const heysense = CATALOG_PRODUCTS.filter((p) => p.manufacturer === "Heysense");
  assert.ok(heysense.length > 0);
  assert.ok(heysense.every((p) => p.isInHouse), "every Heysense product should be in-house");
});

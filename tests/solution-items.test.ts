import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { CATALOG_PRODUCTS, catalogProductHref } from "@/lib/catalog";
import { SOLUTIONS, SOLUTION_MENU } from "@/lib/site-nav";
import { SOLUTION_CONTENT } from "@/lib/solutions-content";
import { SOLUTION_ITEMS, solutionItemHref } from "@/lib/solution-items";
import { loggerPath, softwarePath } from "@/components/marketing/catalog/pdp/signal-paths";

const PRODUCT_HREFS = new Set([
  ...CATALOG_PRODUCTS.map((product) => catalogProductHref(product)),
  "/products/dataloggers",
  "/products/weather-monitoring-station",
  "/products/mobile-apps",
]);

test("every item page belongs to a real solution item", () => {
  for (const key of Object.keys(SOLUTION_ITEMS)) {
    const [slug, item] = key.split("/");
    const solution = SOLUTIONS.find((s) => s.slug === slug);
    assert.ok(solution, `${key}: unknown solution`);
    assert.ok(solution.items.some((entry) => entry.id === item), `${key}: unknown item`);
  }
});

test("every item of a live solution has its own page, and the menu links to it", () => {
  for (const slug of Object.keys(SOLUTION_CONTENT)) {
    const solution = SOLUTIONS.find((s) => s.slug === slug);
    for (const item of solution?.items ?? []) {
      assert.ok(SOLUTION_ITEMS[`${slug}/${item.id}`], `${slug}/${item.id} has no page`);
      assert.equal(solutionItemHref(slug, item.id), `/solutions/${slug}/${item.id}`);
    }
  }
  const menuHrefs = SOLUTION_MENU.flatMap((section) => section.groups.flatMap((g) => g.items.map((i) => i.href)));
  assert.ok(menuHrefs.includes("/solutions/unified-renewable-solution/cms"));
  assert.ok(!menuHrefs.some((href) => /\/solutions\/unified-renewable-solution#/.test(href)));
});

test("item pages link to real products, have images, short descriptions and FAQs", () => {
  for (const [key, content] of Object.entries(SOLUTION_ITEMS)) {
    const href = content.product.href.split("#")[0];
    assert.ok(PRODUCT_HREFS.has(href) || href.startsWith("/solutions/"), `${key}: product link ${content.product.href}`);
    assert.ok(existsSync(join(process.cwd(), "public", content.image.src)), `${key}: missing ${content.image.src}`);
    assert.ok(content.seoDescription.length <= 160, `${key}: description is ${content.seoDescription.length} chars`);
    assert.ok(content.faqs.length > 0 && content.uses.length >= 3, `${key}: thin content`);
    for (const source of content.sources ?? []) assert.match(source.href, /^https:\/\//);
  }
});

test("loggers and software have a Connects to path with the product marked", () => {
  for (const product of CATALOG_PRODUCTS) {
    const path =
      product.categorySlug === "dataloggers"
        ? loggerPath(product)
        : ["sun-scada", "cms", "ems", "mobile-apps"].includes(product.slug)
          ? softwarePath(product)
          : null;
    if (!path) continue;
    assert.equal(path.length, 4, product.slug);
    assert.equal(path.filter((step) => step.self).length, 1, `${product.slug}: one "You are here"`);
  }
});

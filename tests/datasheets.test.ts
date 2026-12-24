import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { DATASHEETS, datasheetSizeLabel, datasheetUrlFor } from "@/lib/datasheets";
import { CATALOG_PRODUCTS } from "@/lib/catalog";

test("every datasheet belongs to a product on the website", () => {
  const slugs = new Set(CATALOG_PRODUCTS.map((product) => product.slug));
  for (const slug of Object.keys(DATASHEETS)) assert.ok(slugs.has(slug), `${slug} is not in the catalog`);
});

test("every datasheet file exists with the recorded size", () => {
  for (const [slug, sheet] of Object.entries(DATASHEETS)) {
    const path = `public/datasheets/${sheet.file}`;
    assert.ok(existsSync(path), `${slug}: ${path} missing`);
    assert.equal(statSync(path).size, sheet.bytes, `${slug}: size changed, update bytes`);
  }
});

test("catalog products carry their datasheet URL; others request one", () => {
  const an009 = CATALOG_PRODUCTS.find((product) => product.slug === "hs-an009")!;
  assert.equal(an009.datasheetUrl, "/datasheets/heysense-hs-an009-datasheet.pdf");
  const csd3 = CATALOG_PRODUCTS.find((product) => product.slug === "csd3")!;
  assert.equal(csd3.datasheetUrl, null);
  assert.equal(datasheetUrlFor("csd3"), null);
});

test("size label", () => {
  assert.equal(datasheetSizeLabel("/datasheets/heysense-hs-an009-datasheet.pdf"), "PDF, 0.5 MB");
  assert.equal(datasheetSizeLabel("https://example.com/x.pdf"), null);
});

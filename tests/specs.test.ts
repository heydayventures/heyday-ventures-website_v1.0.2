import { test } from "node:test";
import assert from "node:assert/strict";
import { CATALOG_PRODUCTS } from "@/lib/catalog";
import { pendingSpecs, specGroups } from "@/components/marketing/catalog/pdp/specs";

const bySlug = (slug: string) => {
  const product = CATALOG_PRODUCTS.find((p) => p.slug === slug);
  assert.ok(product, `missing ${slug}`);
  return product;
};

test("General group leads with manufacturer and model", () => {
  const groups = specGroups(bySlug("smp-10-a"));
  assert.equal(groups[0]?.title, "General");
  assert.deepEqual(
    groups[0]?.rows.slice(0, 2).map((r) => r.label),
    ["Manufacturer", "Model / SKU"],
  );
});

test("unconfirmed figures are listed as pending, never shown as rows", () => {
  const product = bySlug("smp-10-a");
  const shown = specGroups(product).flatMap((g) => g.rows.map((r) => r.value));
  assert.ok(!shown.some((v) => /confirm/i.test(v)));
  assert.ok(pendingSpecs(product).includes("accuracy"));
});

test("field instruments are Heyday products with no OEM branding", () => {
  for (const slug of ["pv-analyzer", "sky-forecast"]) {
    const product = bySlug(slug);
    assert.equal(product.manufacturer, "Heyday");
    const text = [product.name, product.sku, product.summary, ...specGroups(product).flatMap((g) => g.rows.map((r) => `${r.label} ${r.value}`))].join(" ");
    assert.ok(!/entec|reuniwatt|instacast|e-1500|pvet/i.test(text), `${slug}: ${text}`);
  }
  const labels = specGroups(bySlug("pv-analyzer")).flatMap((g) => g.rows.map((r) => r.label));
  assert.ok(labels.includes("Maximum voltage"));
});

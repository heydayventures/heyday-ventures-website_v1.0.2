import { test } from "node:test";
import assert from "node:assert/strict";
import { CATALOG_PRODUCTS } from "@/lib/catalog";
import { SOLUTIONS } from "@/lib/site-nav";
import { SOLUTION_CONTENT } from "@/lib/solutions-content";
import { SOLUTION_KITS, STATION_KITS } from "@/lib/station-kits";

const slugs = new Set(CATALOG_PRODUCTS.map((p) => p.slug));

test("every kit line is a real catalog product", () => {
  for (const kit of [...STATION_KITS, ...SOLUTION_KITS]) {
    for (const item of kit.items) assert.ok(slugs.has(item.slug), `${kit.id}: ${item.slug}`);
  }
});

test("solution content matches the menu's solutions and anchors", () => {
  for (const [slug, content] of Object.entries(SOLUTION_CONTENT)) {
    const solution = SOLUTIONS.find((s) => s.slug === slug);
    assert.ok(solution, `${slug} is not in SOLUTIONS`);
    const ids = new Set(solution.items.map((item) => item.id));
    for (const key of Object.keys(content.items)) assert.ok(ids.has(key), `${slug}#${key} has no menu item`);
    for (const kitId of content.kits ?? []) {
      assert.ok(SOLUTION_KITS.some((kit) => kit.id === kitId), `${slug}: unknown kit ${kitId}`);
    }
    assert.ok(content.faqs.length > 0, `${slug} needs FAQs`);
  }
});

test("the PM-KUSUM page offers a weather station kit and a weather station + SCADA kit", () => {
  const kits = SOLUTION_CONTENT["pm-kusum"].kits ?? [];
  const items = kits.flatMap((id) => SOLUTION_KITS.find((kit) => kit.id === id)?.items.map((i) => i.slug) ?? []);
  assert.ok(items.includes("sun-scada"));
  assert.ok(items.includes("hs-dl-370-pro"));
});

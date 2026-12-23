import { test } from "node:test";
import assert from "node:assert/strict";
import { searchSite } from "@/lib/site-search";

test("a model search returns only matching hits", () => {
  const hits = searchSite("smp", 14);
  assert.ok(hits.length > 0);
  for (const hit of hits) {
    const hay = `${hit.title} ${hit.description} ${hit.tag} ${(hit.keys ?? []).join(" ")}`.toLowerCase();
    assert.ok(hay.includes("smp"), `unrelated hit "${hit.title}" for "smp"`);
  }
});

test("a nonsense query returns nothing", () => {
  assert.deepEqual(searchSite("zzqxv-no-such-thing"), []);
});

test("results respect the limit", () => {
  assert.ok(searchSite("a", 3).length <= 3);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMetadata, clampDescription, DEFAULT_SHARE_IMAGE } from "@/lib/seo";

test("descriptions are clamped to 160 characters at a word", () => {
  const long = "word ".repeat(60);
  const out = clampDescription(long);
  assert.ok(out.length <= 160, String(out.length));
  assert.ok(out.endsWith("…"));
  assert.equal(clampDescription("Short and sweet."), "Short and sweet.");
});

test("every page gets a canonical, share title and share image", () => {
  const meta = buildMetadata({ title: "Careers", description: "Jobs.", path: "/careers" });
  assert.equal(meta.alternates?.canonical, "/careers");
  assert.equal((meta.openGraph as { title?: string }).title, "Careers · Heyday Ventures");
  assert.deepEqual((meta.openGraph as { images?: { url: string }[] }).images?.[0]?.url, DEFAULT_SHARE_IMAGE.url);
  assert.equal(meta.robots, undefined);
});

test("noindex pages are kept out of search but followed", () => {
  const meta = buildMetadata({ title: "Blogs", description: "Soon.", path: "/blogs", noindex: true });
  assert.deepEqual(meta.robots, { index: false, follow: true });
});

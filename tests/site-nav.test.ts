import test from "node:test";
import assert from "node:assert/strict";
import { COMPANY_MENU, isCompanyPath } from "@/lib/site-nav";

test("every page in the Company menu lights the Company tab", () => {
  for (const section of COMPANY_MENU) {
    for (const group of section.groups) {
      for (const item of group.items) {
        assert.ok(isCompanyPath(item.href.split("#")[0]), item.href);
      }
    }
  }
  assert.ok(isCompanyPath("/exhibitions"));
  assert.ok(isCompanyPath("/news/some-article"));
});

test("product, solution and home pages do not light the Company tab", () => {
  for (const path of ["/", "/products", "/products/sun-scada", "/solutions", "/about-us-not-real"]) {
    assert.equal(isCompanyPath(path), false, path);
  }
});

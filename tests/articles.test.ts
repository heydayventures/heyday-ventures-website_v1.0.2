import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { CATALOG_PRODUCTS, catalogProductHref } from "@/lib/catalog";
import { ARTICLES, ARTICLE_KINDS, articleHref, articleHeadings } from "@/lib/articles";
import { COMPANY_MENU, SOLUTIONS } from "@/lib/site-nav";
import { SOLUTION_CONTENT } from "@/lib/solutions-content";
import { isHiddenPagePath } from "@/lib/product-visibility";
import { searchSite } from "@/lib/site-search";

/** Every internal path an article may link to. */
const ROUTES = new Set<string>([
  "/",
  "/about",
  "/careers",
  "/contact",
  "/products",
  "/products/weather-monitoring-station",
  "/products/dataloggers",
  "/products/software",
  "/products/field-instruments",
  "/products/heysense",
  "/products/sensors",
  "/solutions",
  ...Object.values(ARTICLE_KINDS).map((kind) => kind.path),
  ...CATALOG_PRODUCTS.map((product) => catalogProductHref(product)),
  ...SOLUTIONS.filter((solution) => SOLUTION_CONTENT[solution.slug]).map((s) => `/solutions/${s.slug}`),
  ...ARTICLES.map((article) => articleHref(article)),
]);

function internalLinks(text: string) {
  return [...text.matchAll(/\]\((\/[^)\s]*)\)/g)].map((match) => match[1]);
}

test("article slugs are unique within each kind", () => {
  const seen = new Set<string>();
  for (const article of ARTICLES) {
    const key = articleHref(article);
    assert.ok(!seen.has(key), `duplicate ${key}`);
    seen.add(key);
  }
});

test("every kind has published articles", () => {
  for (const kind of Object.keys(ARTICLE_KINDS)) {
    assert.ok(ARTICLES.some((article) => article.kind === kind), `no ${kind} articles`);
  }
});

test("article links point at real pages, never at hidden ones", () => {
  for (const article of ARTICLES) {
    const links = [...article.body.flatMap(internalLinks), ...(article.related ?? []).map((link) => link.href)];
    for (const href of links) {
      const path = href.split(/[?#]/)[0];
      assert.ok(ROUTES.has(path), `${articleHref(article)} links to unknown ${href}`);
      assert.ok(!isHiddenPagePath(path), `${articleHref(article)} links to hidden ${href}`);
    }
  }
});

test("article images exist and descriptions fit a search snippet", () => {
  for (const article of ARTICLES) {
    const file = join(process.cwd(), "public", article.image.src.split("?")[0]);
    assert.ok(existsSync(file), `${articleHref(article)}: missing ${article.image.src}`);
    assert.ok(article.image.width > 0 && article.image.height > 0);
    assert.ok(article.description.length <= 160, `${articleHref(article)} description is ${article.description.length} chars`);
    assert.match(article.published, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test("headings get unique anchors", () => {
  for (const article of ARTICLES) {
    const ids = articleHeadings(article).map((heading) => heading.id);
    assert.equal(new Set(ids).size, ids.length, `${articleHref(article)} has duplicate heading ids`);
  }
});

test("the Resource library is in the menu and search", () => {
  const menuHrefs = COMPANY_MENU.flatMap((section) => section.groups.flatMap((group) => group.items.map((i) => i.href)));
  assert.ok(menuHrefs.includes("/downloads"));
  assert.ok(menuHrefs.includes("/knowledge"));
  for (const query of ["downloads", "datasheet"]) {
    const hits = searchSite(query, 50);
    assert.ok(hits.some((hit) => hit.href === "/downloads"), `search "${query}" misses the Resource library`);
    assert.ok(hits.every((hit) => !isHiddenPagePath(hit.href)), `search "${query}" shows a hidden page`);
  }
});

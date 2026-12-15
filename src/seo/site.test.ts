import test from "node:test";
import assert from "node:assert/strict";
import { pages, site } from "./site";

test("every page has a unique path, title and description", () => {
  for (const key of ["path", "title", "description"] as const) {
    const values = pages.map((p) => p[key]);
    assert.equal(new Set(values).size, values.length, `duplicate ${key}`);
  }
});

test("paths are absolute and the home page is included", () => {
  assert.ok(pages.every((p) => p.path.startsWith("/")));
  assert.ok(pages.some((p) => p.path === "/"));
});

test("titles and descriptions fit what search engines show", () => {
  for (const p of pages) {
    assert.ok(p.title.length <= 80, `title too long: ${p.path} (${p.title.length})`);
    assert.ok(p.description.length >= 50 && p.description.length <= 220, `description length: ${p.path} (${p.description.length})`);
    assert.ok(p.h1.length > 0 && p.summary.length > 40, `missing h1 or summary: ${p.path}`);
  }
});

test("sitemap priorities are valid numbers from 0 to 1 and the site url has no trailing slash", () => {
  for (const p of pages) {
    const n = Number(p.priority);
    assert.ok(n >= 0 && n <= 1, `priority ${p.priority} for ${p.path}`);
  }
  assert.ok(!site.url.endsWith("/"));
  assert.match(site.url, /^https:\/\//);
});

test("every route in App.tsx that should be indexed has page metadata", async () => {
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../App.tsx", import.meta.url), "utf8");
  const routes = [...app.matchAll(/path="([a-z]+)"/g)].map((m) => "/" + m[1]);
  const known = new Set(pages.map((p) => p.path));
  // /result is private (noindex), everything else public must be described
  for (const r of routes.filter((r) => r !== "/result")) assert.ok(known.has(r), `no page metadata for ${r}`);
});

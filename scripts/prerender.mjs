// Runs after `vite build` (via tsx). Writes one real HTML file per public route into dist/ with that page's own
// <title>, description, canonical, Open Graph tags, JSON-LD and a plain-text copy of its content, so search engines and
// link-preview crawlers that do not run JavaScript still see the right page. The React app takes over in the browser.
// Also writes sitemap.xml.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROGRAM_CATALOG } from "../src/data/programCatalog.ts";
import { TRAIT_IDS, TRAITS } from "../src/data/traits.ts";
import { buildHeadTags, buildJsonLd, faq, pages, site } from "../src/seo/site.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function body(route) {
  const page = pages.find((p) => p.path === route);
  const nav = pages
    .filter((p) => p.path !== route)
    .map((p) => `<li><a href="${p.path}">${esc(p.h1)}</a></li>`)
    .join("");

  let extra = "";
  if (route === "/") {
    extra =
      `<h2>What we look at</h2><ul>${TRAIT_IDS.map((t) => `<li><strong>${esc(TRAITS[t].label)}:</strong> ${esc(TRAITS[t].blurb)}</li>`).join("")}</ul>` +
      `<h2>Four learning styles</h2><ul>${PROGRAM_CATALOG.map((p) => `<li><strong>${esc(p.archetype)}:</strong> ${esc(p.learnsBest)}</li>`).join("")}</ul>` +
      `<h2>Frequently asked questions</h2>${faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}`;
  } else if (route === "/assessment") {
    extra = `<h2>Six quick questions, one for each superpower</h2><ul>${TRAIT_IDS.map((t) => `<li>${esc(TRAITS[t].label)}: ${esc(TRAITS[t].blurb)}</li>`).join("")}</ul>`;
  } else if (route === "/programs") {
    extra = PROGRAM_CATALOG.map(
      (p) =>
        `<h2 id="${p.slug}">${esc(p.archetype)}</h2><p>${esc(p.blurb.replace("{name}", "Your child"))}</p><p>Learns best with: ${esc(p.learnsBest)}</p><p>Program: ${esc(p.title)}. ${esc(p.description)}</p><ul>${p.activities.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>`,
    ).join("");
  }

  return (
    `<div style="position:absolute;left:-9999px;top:0;width:1px;height:1px;overflow:hidden">` +
    `<header><a href="/">${esc(site.name)}</a></header>` +
    `<main><h1>${esc(page.h1)}</h1><p>${esc(page.summary)}</p>${extra}</main>` +
    `<nav aria-label="Pages"><ul>${nav}</ul></nav></div>`
  );
}

function render(route) {
  let html = template;
  html = html.replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, `<!-- seo:start -->\n    ${buildHeadTags(route)}\n    <!-- seo:end -->`);
  html = html.replace(
    /<script type="application\/ld\+json" id="ld-json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json" id="ld-json">${JSON.stringify(buildJsonLd(route)).replace(/</g, "\\u003c")}</script>`,
  );
  html = html.replace('<div id="root"></div>', `<div id="root">${body(route)}</div>`);
  return html;
}

for (const page of pages) {
  const html = render(page.path);
  if (page.path === "/") {
    fs.writeFileSync(path.join(dist, "index.html"), html);
  } else {
    const dir = path.join(dist, page.path.slice(1));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html);
  }
  console.log("prerendered", page.path);
}

const today = new Date().toISOString().slice(0, 10);
const urls = pages
  .map(
    (p) =>
      `  <url>\n    <loc>${site.url}${p.path === "/" ? "/" : p.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`,
  )
  .join("\n");
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);
console.log("sitemap.xml written with", pages.length, "urls");

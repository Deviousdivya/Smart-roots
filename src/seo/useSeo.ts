import { useEffect } from "react";
import { absoluteUrl, buildJsonLd, getPage, site } from "./site";

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/** Keeps the document head in sync with the current route (client navigation). */
export function useSeo(path: string, opts: { noindex?: boolean; title?: string } = {}) {
  useEffect(() => {
    const page = getPage(path);
    const title = opts.title ?? page?.title ?? site.name;
    const description = page?.description ?? "";
    const url = absoluteUrl(path);

    document.title = title;
    setMeta("name", "description", description);
    setMeta("name", "robots", opts.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    const ld = document.getElementById("ld-json");
    if (ld) ld.textContent = JSON.stringify(buildJsonLd(path));
  }, [path, opts.noindex, opts.title]);
}

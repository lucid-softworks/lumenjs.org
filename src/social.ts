import type { Page } from "./docs/catalog";

export const origin = "https://lumenjs.org";

export function socialHead(page?: Pick<Page, "href" | "slug" | "text" | "title">) {
  const url = origin + (page?.href ?? "/");
  const isBlog = page?.href.startsWith("/blog/");
  const isIndex = page?.href === "/blog";
  const title = page
    ? page.title + (isIndex ? " · Lumen" : isBlog ? " · Lumen Blog" : " · Lumen Docs")
    : "Lumen — JavaScript engine and runtime in Rust";
  const description = page
    ? page.text
        .split("\n")[0]
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[`*]/g, "")
    : "Install Lumen, an open-source JavaScript engine and runtime written in Rust. Explore its native JIT, web APIs and standalone CLI.";
  const card = !page ? "home" : isIndex ? "blog/index" : (isBlog ? "blog/" : "docs/") + page.slug;
  const image = origin + "/og/" + card + ".png";
  const properties = {
    "og:type": page && !isIndex ? "article" : "website",
    "og:site_name": "Lumen",
    "og:url": url,
    "og:title": title,
    "og:description": description,
    "og:image": image,
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:type": "image/png",
    "og:image:alt": title,
  };
  const names = {
    description,
    "twitter:card": "summary_large_image",
    "twitter:title": title,
    "twitter:description": description,
    "twitter:image": image,
    "twitter:image:alt": title,
  };
  return {
    title,
    elements: new Set([
      { type: "link", props: { rel: "canonical", href: url } },
      ...Object.entries(properties).map(([property, content]) => ({
        type: "meta",
        props: { property, content },
      })),
      ...Object.entries(names).map(([name, content]) => ({
        type: "meta",
        props: { name, content },
      })),
    ]),
  };
}

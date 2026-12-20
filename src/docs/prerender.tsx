import { renderToStaticMarkup } from "react-dom/server";
import { Docs } from "./Docs";
import { pages } from "./catalog";

export function renderPages() {
  return pages.map((page) => ({
    path: page.href,
    title: page.title + " · Lumen Docs",
    description: page.text.split("\n")[0].replaceAll("`", ""),
    html: renderToStaticMarkup(<Docs slug={page.slug} />),
  }));
}

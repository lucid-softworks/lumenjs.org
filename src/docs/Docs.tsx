import * as stylex from "@stylexjs/stylex";
import { useParams } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { Logo, Theme } from "../Home";
import { pages } from "./catalog";
import { SearchDocs } from "./SearchDocs";
import { Chapters } from "./Chapters";
import { Article } from "./Article";
import { Contents } from "./Contents";
import { media } from "./media.stylex";

export function Docs() {
  const { slug = "overview" } = useParams({ strict: false }) as { slug?: string };
  const page = pages.find((p) => p.slug === slug);
  useEffect(() => {
    document.title = (page?.title ?? "Page not found") + " · Lumen Docs";
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [page]);
  return (
    <>
      <header {...stylex.props(s.header)}>
        <div {...stylex.props(s.layout, s.bar)}>
          <div {...stylex.props(s.brand)}>
            <Logo />
            <span {...stylex.props(s.slash)}>/</span>
            <a href="/docs">Docs</a>
          </div>
          <SearchDocs />
          <div {...stylex.props(s.tools)}>
            <a {...stylex.props(s.external)} href="/blog">
              Blog
            </a>
            <a {...stylex.props(s.external)} href="https://github.com/lucid-softworks/lumen">
              GitHub <ArrowUpRight size={15} />
            </a>
            <Theme />
          </div>
        </div>
      </header>
      <div {...stylex.props(s.layout, s.grid)}>
        <Chapters page={page} />
        <main id={page ? "article" : undefined} {...stylex.props(s.article)}>
          {page ? (
            <Article page={page} />
          ) : (
            <>
              <h1>Page not found</h1>
              <a href="/docs">Return to the documentation →</a>
            </>
          )}
        </main>
        {page && <Contents page={page} />}
      </div>
    </>
  );
}

const s = stylex.create({
  layout: { width: "min(92%,1360px)", marginInline: "auto" },
  header: {
    backgroundColor: "var(--paper)",
    position: "sticky",
    top: 0,
    zIndex: 3,
    borderBottomStyle: "solid",
    borderBottomWidth: 1,
    borderBottomColor: "var(--border)",
  },
  bar: { height: 72, display: "flex", alignItems: "center", justifyContent: "space-between" },
  brand: { display: "flex", gap: 14, alignItems: "center", fontSize: 16, fontWeight: 560 },
  slash: { color: "var(--border)", fontSize: 24, fontWeight: 350 },
  tools: { display: "flex", alignItems: "center", gap: 20 },
  external: {
    display: { default: "none", [media.phone]: "flex" },
    gap: 4,
    alignItems: "center",
    fontSize: 14,
    fontWeight: 550,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0,1fr)",
      [media.tablet]: "232px minmax(0,1fr)",
      [media.wide]: "244px minmax(0,1fr) 190px",
    },
    columnGap: "clamp(30px,4vw,66px)",
    alignItems: "start",
  },
  article: {
    paddingBlock: { default: "30px 50px", [media.tablet]: "42px 80px" },
    minWidth: 0,
    width: "min(100%,790px)",
    marginInline: "auto",
  },
});

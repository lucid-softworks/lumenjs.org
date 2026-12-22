import * as stylex from "@stylexjs/stylex";
import { useEffect, useRef, useState } from "react";
import { Search, X, ChevronRight } from "lucide-react";
import { pages } from "./catalog";
import { media } from "./media.stylex";

export function SearchDocs() {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase().split(/\s+/);
  const results = pages
    .flatMap((page) => {
      const body = (page.title + " " + page.text).toLowerCase();
      if (!words.every((word) => body.includes(word))) return [];
      const titleMatch = words.every((word) => page.title.toLowerCase().includes(word));
      const match = page.text
        .split("\n")
        .find((line) => line.trim() && words.every((word) => line.toLowerCase().includes(word)));
      return [
        {
          page,
          score: titleMatch ? 2 : match ? 1 : 0,
          detail: titleMatch
            ? page.group
            : match?.replace(/[#*`]/g, "").replace(/\[(.*?)\]\(.*?\)/g, "$1") || page.group,
        },
      ];
    })
    .sort((a, b) => b.score - a.score);
  function open() {
    ref.current?.showModal();
    ref.current?.querySelector("input")?.focus();
  }
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, []);
  return (
    <>
      <button aria-label="Search documentation" {...stylex.props(s.search)} onClick={open}>
        <Search size={18} />
        <span {...stylex.props(s.searchText)}>Search documentation</span>
        <kbd {...stylex.props(s.shortcut)}>⌘ K</kbd>
      </button>
      <dialog
        ref={ref}
        aria-label="Search documentation"
        {...stylex.props(s.dialog)}
        onClose={() => setQuery("")}
      >
        <div {...stylex.props(s.inputRow)}>
          <Search size={18} />
          <input
            type="search"
            aria-label="Search query"
            placeholder="Search documentation…"
            value={query}
            {...stylex.props(s.input)}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) location.assign(results[0].page.href);
            }}
          />
          <button
            aria-label="Close search"
            {...stylex.props(s.square)}
            onClick={() => ref.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        <div {...stylex.props(s.results)}>
          {results.length === 0 && (
            <p role="status">No matching pages. Try “server” or “modules”.</p>
          )}
          {results.map(({ page, detail }) => (
            <a href={page.href} key={page.slug} {...stylex.props(s.result)}>
              <page.icon size={18} />
              <span {...stylex.props(s.ellipsis)}>
                {page.title}
                <span {...stylex.props(s.detail)}>{detail}</span>
              </span>
              <ChevronRight size={16} />
            </a>
          ))}
        </div>
      </dialog>
    </>
  );
}

const s = stylex.create({
  search: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    paddingInline: 12,
    marginLeft: { default: "auto", [media.phone]: 0 },
    height: 44,
    width: { default: 44, [media.phone]: "min(37vw,460px)" },
    borderWidth: { default: 0, [media.phone]: 1 },
    borderStyle: "solid",
    borderColor: { default: "var(--border)", ":hover": "var(--accent)" },
    borderRadius: 10,
    backgroundColor: { default: "transparent", [media.phone]: "var(--bg)" },
    color: "var(--muted)",
    fontSize: 14,
  },
  searchText: { display: { default: "none", [media.phone]: "block" } },
  shortcut: {
    display: { default: "none", [media.phone]: "block" },
    marginLeft: "auto",
    padding: "1px 6px",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border)",
    borderRadius: 5,
    fontSize: 12,
    backgroundColor: "var(--paper)",
  },
  dialog: {
    padding: 0,
    color: "var(--ink)",
    backgroundColor: "var(--paper)",
    width: "min(92vw,600px)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border)",
    borderRadius: 14,
    boxShadow: "0 12px 60px #10080022",
  },
  inputRow: {
    display: "flex",
    alignItems: "center",
    paddingInline: 16,
    height: 60,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "var(--border)",
  },
  input: {
    minWidth: 0,
    flexGrow: 1,
    borderWidth: 0,
    backgroundColor: "transparent",
    font: "inherit",
    color: "inherit",
  },
  square: { width: 44, height: 44, display: "grid", placeItems: "center" },
  results: { maxHeight: "min(54dvh,420px)", overflowY: "auto", padding: 10 },
  result: {
    display: "grid",
    gridTemplateColumns: "20px minmax(0,1fr) 18px",
    alignItems: "center",
    padding: "10px 12px",
    borderRadius: 7,
    fontWeight: 570,
    gap: 12,
    backgroundColor: {
      default: "transparent",
      ":hover": "var(--soft)",
      ":focus-visible": "var(--soft)",
    },
  },
  ellipsis: { minWidth: 0 },
  detail: {
    display: "block",
    color: "var(--muted)",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    fontWeight: 400,
    fontSize: 13,
  },
});

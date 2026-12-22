import * as stylex from "@stylexjs/stylex";
import { Fragment, useState } from "react";
import { Menu, ChevronDown } from "lucide-react";
import { pages, type Page } from "./catalog";
import { media } from "./media.stylex";

export function Chapters({ page }: { page: Page | undefined }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        aria-expanded={open}
        aria-controls="chapters"
        onClick={() => setOpen(!open)}
        {...stylex.props(s.menu)}
      >
        <Menu size={18} />
        {page?.title ?? "Browse docs"}
        <ChevronDown size={16} />
      </button>
      <nav id="chapters" aria-label="Documentation" {...stylex.props(s.sidebar, open && s.show)}>
        {pages.map((item, i) => (
          <Fragment key={item.slug}>
            {item.group !== pages[i - 1]?.group && <h2 {...stylex.props(s.group)}>{item.group}</h2>}
            <a
              href={item.href}
              aria-current={item === page ? "page" : undefined}
              {...stylex.props(s.item, item === page && s.selected)}
            >
              <item.icon size={17} strokeWidth={1.75} />
              {item.title}
            </a>
          </Fragment>
        ))}
      </nav>
    </>
  );
}

const s = stylex.create({
  sidebar: {
    display: { default: "none", [media.tablet]: "block" },
    position: { default: "static", [media.tablet]: "sticky" },
    top: 73,
    paddingBlock: { default: "0 26px", [media.tablet]: "16px 40px" },
    maxHeight: { default: "none", [media.tablet]: "calc(100dvh - 73px)" },
    overflowY: "auto",
    borderRightWidth: { default: 0, [media.tablet]: 1 },
    borderRightColor: "var(--border)",
    borderRightStyle: "solid",
    paddingRight: { default: 0, [media.tablet]: 16 },
  },
  show: { display: "block" },
  menu: {
    display: { default: "flex", [media.tablet]: "none" },
    alignItems: "center",
    gap: 10,
    minHeight: 52,
    fontSize: 14,
    borderBottomColor: "var(--border)",
    borderBottomStyle: "solid",
    borderBottomWidth: 1,
  },
  group: { fontSize: 14, fontWeight: 670, margin: "24px 0 8px 10px", letterSpacing: "-.015em" },
  item: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    paddingInline: 10,
    minHeight: 40,
    fontSize: 14,
    letterSpacing: "-.012em",
    borderRadius: 7,
    color: { default: "var(--muted)", ":hover": "var(--ink)" },
    backgroundColor: { default: "transparent", ":hover": "var(--paper)" },
  },
  selected: {
    backgroundColor: { default: "var(--soft)", ":hover": "var(--soft)" },
    color: { default: "var(--docAccent)", ":hover": "var(--docAccent)" },
    fontWeight: 600,
  },
});

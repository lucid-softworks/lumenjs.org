import * as stylex from "@stylexjs/stylex";
import { useEffect, useState } from "react";
import { List, ArrowUpRight } from "lucide-react";
import { anchor } from "../headings";
import type { Page } from "./catalog";
import { media } from "./media.stylex";

export function Contents({ page }: { page: Page }) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const headings = Array.from(document.querySelectorAll("#article h2"));
    function update() {
      const current = headings.filter((h) => h.getBoundingClientRect().top < 165).at(-1);
      setActive(current?.id ?? "");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [page]);
  return (
    <aside {...stylex.props(s.aside)}>
      <h2 {...stylex.props(s.tocTitle)}>
        <List size={16} />
        On this page
      </h2>
      {page.headings.map((heading) => (
        <a
          key={heading}
          {...stylex.props(s.tocLink, active === anchor(heading) && s.current)}
          href={"#" + anchor(heading)}
        >
          {heading}
        </a>
      ))}
      <a {...stylex.props(s.feedback)} href="https://github.com/lucid-softworks/lumen/issues/new">
        Report an issue <ArrowUpRight size={14} />
      </a>
    </aside>
  );
}

const s = stylex.create({
  aside: {
    display: { default: "none", [media.wide]: "block" },
    position: "sticky",
    top: 115,
    fontSize: 14,
    color: "var(--muted)",
  },
  tocTitle: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 14,
    color: "var(--ink)",
    fontWeight: 630,
    marginBottom: 10,
  },
  tocLink: { display: "block", paddingBlock: 7, fontSize: 13.5 },
  current: { color: "var(--docAccent)", fontWeight: 600 },
  feedback: {
    display: "flex",
    gap: 4,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "var(--border)",
    marginTop: 18,
    paddingTop: 18,
    fontSize: 13.5,
  },
});

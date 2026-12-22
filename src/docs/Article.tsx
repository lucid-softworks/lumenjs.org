import * as stylex from "@stylexjs/stylex";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { pages, type Page } from "./catalog";
import { Prose } from "./Prose";

export function Article({ page }: { page: Page }) {
  const index = pages.indexOf(page);
  const prev = pages[index - 1];
  const next = pages[index + 1];
  return (
    <>
      <div {...stylex.props(s.breadcrumb)}>{page.group}</div>
      <h1 {...stylex.props(s.title)}>{page.title}</h1>
      {index === 0 && <div aria-hidden="true" {...stylex.props(s.art)} />}
      <Prose text={page.text} />
      <nav aria-label="Adjacent pages" {...stylex.props(s.pager)}>
        {prev && (
          <a href={prev.href} {...stylex.props(s.pageLink)}>
            <ArrowLeft size={16} />
            {prev.title}
          </a>
        )}
        {next && (
          <a href={next.href} {...stylex.props(s.pageLink, s.next)}>
            {next.title}
            <ArrowRight size={16} />
          </a>
        )}
      </nav>
    </>
  );
}

const s = stylex.create({
  breadcrumb: { color: "var(--docAccent)", fontWeight: 600, fontSize: 14, marginBottom: 8 },
  title: {
    fontSize: "clamp(34px,3.5vw,48px)",
    lineHeight: 1.14,
    letterSpacing: "-.055em",
    fontWeight: 690,
    overflowWrap: "anywhere",
  },
  art: {
    height: "clamp(115px,15vw,215px)",
    backgroundImage: "var(--art)",
    backgroundSize: "100% auto",
    backgroundPosition: "right 53%",
    imageRendering: "pixelated",
    borderRadius: 14,
    marginBlock: "24px 22px",
  },
  pager: {
    display: "flex",
    justifyContent: "space-between",
    gap: 16,
    marginTop: 48,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "var(--border)",
    paddingTop: 24,
  },
  pageLink: {
    display: "flex",
    gap: 7,
    alignItems: "center",
    fontSize: 14,
    fontWeight: 570,
    minHeight: 44,
  },
  next: { marginLeft: "auto", textAlign: "right" },
});

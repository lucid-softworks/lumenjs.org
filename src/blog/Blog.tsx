import * as stylex from "@stylexjs/stylex";
import { useParams } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Header } from "../Home";
import { Prose } from "../docs/Prose";
import { blog, posts } from "./catalog";
import { anchor, sectionTitles } from "../headings";

const format = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

function Byline({ post }: { post: (typeof posts)[number] }) {
  return (
    <div {...stylex.props(s.byline)}>
      <strong {...stylex.props(s.category)}>{post.category}</strong>
      <time dateTime={post.date}>{format.format(new Date(post.date))}</time>
    </div>
  );
}

export function Blog() {
  const { slug } = useParams({ strict: false }) as { slug?: string };
  const post = posts.find((item) => item.slug === slug);
  const sections = post && (
    <nav aria-label="Article sections">
      {sectionTitles(post.text).map((title) => (
        <a key={title} href={"#" + anchor(title)} {...stylex.props(s.section)}>
          {title}
        </a>
      ))}
    </nav>
  );
  return (
    <>
      <Header />
      <main {...stylex.props(s.blog, post && s.post)}>
        {!slug ? (
          <>
            <h1 {...stylex.props(s.title)}>{blog.title}</h1>
            <p {...stylex.props(s.summary)}>{blog.text}</p>
            <div {...stylex.props(s.landscape)} aria-hidden="true" />
            {posts.map((item, index) => (
              <article key={item.slug} {...stylex.props(s.article, index > 0 && s.divider)}>
                <Byline post={item} />
                <h2>
                  <a href={item.href} {...stylex.props(s.link)}>
                    {item.title}
                    <ArrowRight {...stylex.props(s.arrow)} aria-hidden="true" />
                  </a>
                </h2>
                <p {...stylex.props(s.summary)}>{item.text.split("\n")[0]}</p>
              </article>
            ))}
          </>
        ) : (
          <>
            <a {...stylex.props(s.back)} href="/blog">
              <ArrowLeft size={17} /> All posts
            </a>
            {post ? (
              <article {...stylex.props(s.article, s.reading)}>
                <div {...stylex.props(s.body)}>
                  <Byline post={post} />
                  <h1 {...stylex.props(s.title)}>{post.title}</h1>
                  <details {...stylex.props(s.contents)}>
                    <summary {...stylex.props(s.toggle)}>In this article</summary>
                    {sections}
                  </details>
                  <Prose text={post.text} />
                </div>
                <aside {...stylex.props(s.sidebar)}>
                  <h2 {...stylex.props(s.label)}>In this article</h2>
                  {sections}
                </aside>
              </article>
            ) : (
              <h1 {...stylex.props(s.title)}>Post not found</h1>
            )}
          </>
        )}
      </main>
    </>
  );
}

const desktop = "@media (min-width: 1200px)";
const s = stylex.create({
  post: { width: { default: "min(88%, 920px)", [desktop]: "min(90%, 1200px)" } },
  reading: {
    display: { default: "block", [desktop]: "grid" },
    gridTemplateColumns: "minmax(0, 1fr) 240px",
    columnGap: "clamp(48px, 5vw, 72px)",
    alignItems: "start",
  },
  body: { minWidth: 0, fontSize: { default: 16, "@media (min-width: 900px)": 18 } },
  sidebar: {
    display: { default: "none", [desktop]: "block" },
    position: "sticky",
    top: 40,
    maxHeight: "calc(100dvh - 80px)",
    overflowY: "auto",
    borderLeftWidth: 1,
    borderLeftStyle: "solid",
    borderLeftColor: "var(--border)",
    paddingInline: 20,
    fontSize: 14,
  },
  label: { fontSize: 15, fontWeight: 650, marginBottom: 8, color: "var(--docAccent)" },
  blog: {
    width: "min(88%, 720px)",
    margin: "clamp(36px, 6vw, 80px) auto 96px",
  },
  title: {
    fontSize: "clamp(36px, 5vw, 56px)",
    lineHeight: 1.08,
    letterSpacing: "-.055em",
    textWrap: "balance",
  },
  summary: { marginTop: 12, fontSize: 17, color: "var(--muted)" },
  landscape: {
    marginTop: 30,
    height: "clamp(100px, 18vw, 180px)",
    borderRadius: 14,
    backgroundImage: "var(--art)",
    backgroundPosition: "right 53%",
    backgroundSize: "cover",
    imageRendering: "pixelated",
  },
  contents: {
    display: { default: "block", [desktop]: "none" },
    marginBlock: 22,
    paddingInline: 16,
    borderRadius: 10,
    backgroundColor: "var(--soft)",
    fontSize: 15,
  },
  toggle: { cursor: "pointer", paddingBlock: 12, color: "var(--docAccent)", fontWeight: 600 },
  section: {
    display: "block",
    paddingBlock: 8,
    color: { default: "var(--ink)", ":hover": "var(--docAccent)" },
  },
  article: { paddingBlock: 32 },
  divider: { borderTopWidth: 1, borderTopStyle: "solid", borderTopColor: "var(--border)" },
  byline: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    fontSize: 14,
    color: "var(--muted)",
    marginBottom: 12,
  },
  category: { color: "var(--docAccent)" },
  back: {
    display: "flex",
    alignItems: "center",
    width: "fit-content",
    gap: 6,
    fontSize: 14,
    color: { default: "var(--muted)", ":hover": "var(--docAccent)" },
    marginBottom: 12,
  },
  link: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    fontSize: "clamp(24px, 3vw, 30px)",
    letterSpacing: "-.04em",
    lineHeight: 1.2,
  },
  arrow: { flexShrink: 0, color: "var(--docAccent)" },
});

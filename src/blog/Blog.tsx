import * as stylex from "@stylexjs/stylex";
import { useParams } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Header } from "../Home";
import { Prose } from "../docs/Prose";
import { blog, posts } from "./catalog";
import { anchor, sectionTitles } from "../headings";
import { s } from "./styles";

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
  return (
    <>
      <Header />
      <main {...stylex.props(s.blog)}>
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
              <article {...stylex.props(s.article)}>
                <Byline post={post} />
                <h1 {...stylex.props(s.title)}>{post.title}</h1>
                <details {...stylex.props(s.contents)}>
                  <summary {...stylex.props(s.toggle)}>In this article</summary>
                  <nav aria-label="Article sections">
                    {sectionTitles(post.text).map((title) => (
                      <a key={title} href={"#" + anchor(title)} {...stylex.props(s.section)}>
                        {title}
                      </a>
                    ))}
                  </nav>
                </details>
                <Prose text={post.text} />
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

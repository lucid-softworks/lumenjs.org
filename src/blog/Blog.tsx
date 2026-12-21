import { useParams } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Header } from "../Home";
import { Prose } from "../docs/Prose";
import { blog, posts } from "./catalog";

const format = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

function Byline({ post }: { post: (typeof posts)[number] }) {
  return (
    <div className="byline">
      <strong>{post.category}</strong>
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
      <main className="blog">
        {!slug ? (
          <>
            <h1>{blog.title}</h1>
            <p>{blog.text}</p>
            <div className="landscape" aria-hidden="true" />
            {posts.map((item) => (
              <article key={item.slug}>
                <Byline post={item} />
                <h2>
                  <a href={item.href}>
                    {item.title}
                    <ArrowRight aria-hidden="true" />
                  </a>
                </h2>
                <p>{item.text.split("\n")[0]}</p>
              </article>
            ))}
          </>
        ) : (
          <>
            <a className="back" href="/blog">
              <ArrowLeft size={17} /> All posts
            </a>
            {post ? (
              <article>
                <Byline post={post} />
                <h1>{post.title}</h1>
                <Prose text={post.text} />
              </article>
            ) : (
              <h1>Post not found</h1>
            )}
          </>
        )}
      </main>
    </>
  );
}

import { useParams } from "@tanstack/react-router";
import * as stylex from "@stylexjs/stylex";
import { useState, useEffect, useRef, Children, isValidElement, Fragment } from "react";
import Markdown from "react-markdown";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Search,
  X,
  Menu,
  List,
  ChevronRight,
} from "lucide-react";
import { Logo, Theme } from "../Home";
import { Snippet } from "../Samples";
import { pages, anchor, type Page } from "./catalog";
import { s } from "./styles";

function SearchDocs() {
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

function Contents({ page }: { page: Page }) {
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

function Article({ page }: { page: Page }) {
  const index = pages.indexOf(page);
  const prev = pages[index - 1];
  const next = pages[index + 1];
  return (
    <main id="article" {...stylex.props(s.article)}>
      <div {...stylex.props(s.breadcrumb)}>{page.group}</div>
      <h1 {...stylex.props(s.title)}>{page.title}</h1>
      {index === 0 && <div aria-hidden="true" {...stylex.props(s.art)} />}
      <div className="prose">
        <Markdown
          components={{
            h2: ({ children }) => (
              <h2 id={anchor(String(children))}>
                <a href={"#" + anchor(String(children))}>{children}</a>
              </h2>
            ),
            pre: ({ children }) => {
              const child = Children.only(children);
              if (!isValidElement<{ className: string; children: string }>(child))
                return <pre>{children}</pre>;
              const lang = child.props.className?.replace("language-", "");
              const language =
                lang === "bash" || lang === "rust" || lang === "powershell" ? lang : "javascript";
              return (
                <div {...stylex.props(s.block)}>
                  <Snippet language={language} code={child.props.children.replace(/\n$/, "")} />
                </div>
              );
            },
          }}
        >
          {page.text}
        </Markdown>
      </div>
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
    </main>
  );
}
export function Docs() {
  const { slug = "overview" } = useParams({ strict: false }) as { slug?: string };
  const page = pages.find((p) => p.slug === slug);
  const [open, setOpen] = useState(false);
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
            <a {...stylex.props(s.external)} href="https://github.com/lucid-softworks/lumen">
              GitHub <ArrowUpRight size={15} />
            </a>
            <Theme />
          </div>
        </div>
      </header>
      <div {...stylex.props(s.layout, s.grid)}>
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
              {item.group !== pages[i - 1]?.group && (
                <h2 {...stylex.props(s.group)}>{item.group}</h2>
              )}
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
        {page ? (
          <>
            <Article page={page} />
            <Contents page={page} />
          </>
        ) : (
          <main {...stylex.props(s.article)}>
            <h1>Page not found</h1>
            <a href="/docs">Return to the documentation →</a>
          </main>
        )}
      </div>
    </>
  );
}

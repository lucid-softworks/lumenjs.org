import type { PrerenderArguments } from "vite-prerender-plugin";
import { origin, socialHead } from "./social";
import { createRoot, hydrateRoot } from "react-dom/client";
import {
  lazyRouteComponent,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import "@fontsource-variable/inter";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./base.css";
import "./docs/prose.css";
import "./blog/blog.css";
import { Home } from "./Home";
const root = createRootRoute({
  notFoundComponent: () => (
    <main style={{ padding: "10%" }}>
      <h1>Page not found</h1>
      <a href="/">Return to Lumen →</a>
    </main>
  ),
});
const home = createRoute({ getParentRoute: () => root, path: "/", component: Home });
const Docs = lazyRouteComponent(() => import("./docs/Docs"), "Docs");
const docs = createRoute({ getParentRoute: () => root, path: "/docs", component: Docs });
const topic = createRoute({ getParentRoute: () => root, path: "/docs/$slug", component: Docs });
const Blog = lazyRouteComponent(() => import("./blog/Blog"), "Blog");
const blogIndex = createRoute({ getParentRoute: () => root, path: "/blog", component: Blog });
const post = createRoute({ getParentRoute: () => root, path: "/blog/$slug", component: Blog });
const routeTree = root.addChildren([home, docs, topic, blogIndex, post]);
async function app(url?: string) {
  const router = createRouter({
    routeTree,
    origin: url ? origin : undefined,
    history: url ? createMemoryHistory({ initialEntries: [url] }) : undefined,
  });
  await router.load();
  return <RouterProvider router={router} />;
}

export async function prerender({ url }: PrerenderArguments) {
  const { renderToString } = await import("react-dom/server.edge");
  const { pages } = await import("./docs/catalog");
  const { blog, posts } = await import("./blog/catalog");
  const allPages = [...pages, blog, ...posts];
  const page = allPages.find((item) => item.href === url);
  return {
    html: renderToString(await app(url)),
    links: url === "/" ? new Set(allPages.map((item) => item.href)) : undefined,
    head: socialHead(page),
  };
}

async function mount() {
  const container = document.getElementById("root")!;
  const view = await app();
  // Unknown paths can receive the homepage HTML from the static host.
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical?.href === origin + (location.pathname.replace(/\/$/, "") || "/"))
    hydrateRoot(container, view);
  else createRoot(container).render(view);
}
if (typeof document !== "undefined") void mount();

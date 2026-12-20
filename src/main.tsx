import { lazy } from "react";
import { createRoot } from "react-dom/client";
import { createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import "@fontsource-variable/inter";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./base.css";
import "./docs/prose.css";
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
const Docs = lazy(() => import("./docs/Docs").then((module) => ({ default: module.Docs })));
const docs = createRoute({ getParentRoute: () => root, path: "/docs", component: () => <Docs /> });
const topic = createRoute({ getParentRoute: () => root, path: "/docs/$slug", component: Topic });
function Topic() {
  const { slug } = topic.useParams();
  return <Docs key={slug} slug={slug} />;
}
const router = createRouter({ routeTree: root.addChildren([home, docs, topic]) });
createRoot(document.getElementById("root")!).render(<RouterProvider router={router} />);

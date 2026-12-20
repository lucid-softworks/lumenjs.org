import { createRoot } from "react-dom/client";
import { createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import "@fontsource-variable/inter";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./base.css";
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
const router = createRouter({ routeTree: root.addChildren([home]) });
createRoot(document.getElementById("root")!).render(<RouterProvider router={router} />);

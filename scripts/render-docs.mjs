import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { build } from "vite";
const outDir = "node_modules/.cache/lumen-render";
try {
  await build({
    build: {
      ssr: "src/docs/prerender.tsx",
      outDir,
      emptyOutDir: true,
      rollupOptions: { output: { entryFileNames: "render.mjs" } },
    },
  });
  const { renderPages } = await import("../" + outDir + "/render.mjs");
  const shell = await readFile("dist/index.html", "utf8");
  await mkdir("dist/docs", { recursive: true });
  for (const page of renderPages()) {
    const html = shell
      .replace(/<title>.*?<\/title>/, "<title>" + page.title + "</title>")
      .replace(
        /<meta\s+name="description"[^>]*>/,
        '<meta name="description" content="' +
          page.description.replaceAll("&", "&amp;").replaceAll('"', "&quot;") +
          '">',
      )
      .replace('<div id="root"></div>', () => '<div id="root">' + page.html + "</div>");
    await writeFile("dist" + page.path + ".html", html);
  }
} finally {
  await rm(outDir, { recursive: true, force: true });
}

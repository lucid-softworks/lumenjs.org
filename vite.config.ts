import { fileURLToPath } from "node:url";
import { vitePrerenderPlugin } from "vite-prerender-plugin";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import stylex from "@stylexjs/unplugin";
export default defineConfig({
  resolve: {
    // Markdown must decode entities during the build without a browser DOM.
    alias: {
      "decode-named-character-reference": fileURLToPath(
        import.meta.resolve("decode-named-character-reference"),
      ),
    },
  },
  plugins: [stylex.vite(), react(), vitePrerenderPlugin({ renderTarget: "#root" })],
});

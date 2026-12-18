import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { shortLinks } from "./src/data/routes.ts";

export default defineConfig({
  site: "https://sid200026.com",
  // Astro 7 defaults to "jsx", which drops spaces between inline elements.
  compressHTML: true,
  integrations: [react(), sitemap()],
  // Short links: sid200026.com/<path> forwards to the destination. Listed in
  // src/data/routes.ts and built as static meta-refresh pages, so they work on GitHub Pages.
  redirects: Object.fromEntries(shortLinks.map(({ path, to }) => [path, to])),
  vite: {
    plugins: [tailwindcss()],
  },
});

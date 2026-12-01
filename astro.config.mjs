import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://sid200026.com",
  integrations: [react(), sitemap()],
  // Short links: sid200026.com/<key> forwards to the destination.
  // Built as static meta-refresh pages, so they work on GitHub Pages.
  redirects: {
    "/github": "https://github.com/Sid200026",
    "/linkedin": "https://www.linkedin.com/in/sid200026",
    "/x": "https://x.com/Sid200026",
    "/fai": "https://faibench.com",
    "/hydra": "https://aclanthology.org/2026.emnlp-industry.82/",
    "/writing": "/research",
    "/blog": "https://blog.sid200026.com",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});

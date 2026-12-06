// Markdown versions of every page: /index.md, /research.md, /projects.md,
// /about.md, /contact.md and /privacy.md, plus /index.html.md (the llms.txt convention
// for "/"). GitHub Pages serves .md files as text/markdown.
import type { APIRoute, GetStaticPaths } from "astro";
import { profile } from "@/data/profile";
import { markdownFiles } from "@/lib/markdown";

export const getStaticPaths = (() =>
  Object.keys(markdownFiles(profile, new URL(import.meta.env.SITE))).map((page) => ({
    params: { page },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params, site }) => {
  const body = markdownFiles(profile, site!)[params.page!];
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
};

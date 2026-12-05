// Markdown versions of every page: /index.md, /research.md, /about.md,
// /contact.md, /privacy.md, plus /index.html.md (the llms.txt convention for
// "/") and /404.md, which edge/worker.ts serves with a 404 status to clients
// that ask for Markdown.
import type { APIRoute, GetStaticPaths } from "astro";
import { profile } from "@/data/profile";
import { markdownFiles } from "@/lib/markdown";
import { MARKDOWN_CONTENT_TYPE } from "@/lib/negotiate";

export const getStaticPaths = (() =>
  Object.keys(markdownFiles(profile, new URL(import.meta.env.SITE))).map((page) => ({
    params: { page },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params, site }) => {
  const body = markdownFiles(profile, site!)[params.page!];
  return new Response(body, { headers: { "Content-Type": MARKDOWN_CONTENT_TYPE } });
};

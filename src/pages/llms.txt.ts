// /llms.txt (https://llmstxt.org): what this site covers, when an agent
// should use it, and links to the Markdown version of every page.
import type { APIRoute } from "astro";
import { profile } from "@/data/profile";
import { llmsTxt } from "@/lib/markdown";

export const GET: APIRoute = ({ site }) =>
  new Response(llmsTxt(profile, site!), { headers: { "Content-Type": "text/plain; charset=utf-8" } });

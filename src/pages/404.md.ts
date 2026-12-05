import type { APIRoute } from "astro";
import { notFoundMarkdown } from "@/lib/markdown";
import { markdownResponse } from "@/lib/responses";

// The Markdown body for unknown paths. The host's middleware serves it with a 404 status.
export const GET: APIRoute = ({ site }) => markdownResponse(notFoundMarkdown(site!));

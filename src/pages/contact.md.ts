import type { APIRoute } from "astro";
import { profile } from "@/data/profile";
import { infoPage } from "@/data/pages";
import { infoPageMarkdown } from "@/lib/markdown";
import { markdownResponse } from "@/lib/responses";

export const GET: APIRoute = ({ site }) => markdownResponse(infoPageMarkdown(infoPage(profile, "contact"), site!));

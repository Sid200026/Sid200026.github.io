import type { APIRoute } from "astro";
import { profile } from "@/data/profile";
import { researchMarkdown } from "@/lib/markdown";
import { markdownResponse } from "@/lib/responses";

export const GET: APIRoute = ({ site }) => markdownResponse(researchMarkdown(profile, site!));

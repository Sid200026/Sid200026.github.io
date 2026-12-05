import type { APIRoute } from "astro";
import { profile } from "@/data/profile";
import { homeMarkdown } from "@/lib/markdown";
import { markdownResponse } from "@/lib/responses";

export const GET: APIRoute = ({ site }) => markdownResponse(homeMarkdown(profile, site!));

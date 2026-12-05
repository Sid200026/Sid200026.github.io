import type { APIRoute } from "astro";
import { profile } from "@/data/profile";
import { llmsTxt } from "@/lib/markdown";
import { textResponse } from "@/lib/responses";

export const GET: APIRoute = ({ site }) => textResponse(llmsTxt(profile, site!));

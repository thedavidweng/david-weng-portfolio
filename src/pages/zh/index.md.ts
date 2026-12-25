import type { APIRoute } from "astro";

import { markdownResponse } from "@/lib/responses";
import { generateIndexMd } from "@/lib/site-markdown";

export const prerender = true;

export const GET: APIRoute = () => markdownResponse(generateIndexMd("zh"));

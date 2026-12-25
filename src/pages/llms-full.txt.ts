import type { APIRoute } from "astro";

import { textResponse } from "@/lib/responses";
import { generateLlmsFull } from "@/lib/site-markdown";

export const prerender = true;

export const GET: APIRoute = () => textResponse(generateLlmsFull());

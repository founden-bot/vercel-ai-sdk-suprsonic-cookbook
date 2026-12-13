import { tool } from "ai";
import { z } from "zod";

export interface SuprsonicToolsOptions {
  apiKey?: string;
  baseUrl?: string;
}

async function callSuprsonic(capability: string, body: Record<string, unknown>, opts: SuprsonicToolsOptions) {
  const key = (opts.apiKey || process.env.SUPRSONIC_API_KEY || "").trim();
  if (!key) {
    throw new Error("Set SUPRSONIC_API_KEY (25 free credits at https://suprsonic.ai/get-api-key?utm_source=vercel_ai)");
  }
  const base = (opts.baseUrl || "https://suprsonic.ai").replace(/\/$/, "");
  const res = await fetch(`${base}/v1/run/${capability}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "User-Agent": "vercel-ai-suprsonic/0.1.0",
    },
    body: JSON.stringify(body),
  });
  return res.json();
}

export function createSuprsonicTools(opts: SuprsonicToolsOptions = {}) {
  return {
    suprsonicSearch: tool({
      description: "Search Google Web, News, Scholar, Shopping, or Maps via Suprsonic.",
      parameters: z.object({
        query: z.string(),
        mode: z.enum(["serp", "ai", "deep"]).default("serp"),
        vertical: z.enum(["web", "news", "scholar", "shopping", "maps"]).default("web"),
        num_results: z.number().int().min(1).max(20).default(5),
      }),
      execute: (params) => callSuprsonic("search", params, opts),
    }),
    suprsonicScrape: tool({
      description: "Scrape any public webpage into clean LLM-ready Markdown via Suprsonic.",
      parameters: z.object({
        url: z.string().url(),
        mode: z.enum(["fast", "standard", "thorough"]).default("fast"),
      }),
      execute: (params) => callSuprsonic("scrape", { ...params, output: "markdown" }, opts),
    }),
    suprsonicResearch: tool({
      description: "Run multi-step cited web research via Suprsonic.",
      parameters: z.object({ query: z.string(), depth: z.enum(["standard", "deep"]).default("standard") }),
      execute: (params) => callSuprsonic("research", params, opts),
    }),
    suprsonicEnrichCompany: tool({
      description: "Enrich company headcount, industry, headquarters, and socials by domain.",
      parameters: z.object({ domain: z.string() }),
      execute: (params) => callSuprsonic("companies", params, opts),
    }),
    suprsonicFindEmail: tool({
      description: "Find a verified work email by name and domain ($0 on misses).",
      parameters: z.object({ first_name: z.string(), last_name: z.string(), domain: z.string() }),
      execute: (params) => callSuprsonic("emails", params, opts),
    }),
    suprsonicVerifyEmail: tool({
      description: "Verify email deliverability, MX records, and disposable status.",
      parameters: z.object({ email: z.string().email() }),
      execute: (params) => callSuprsonic("email-verify", params, opts),
    }),
    suprsonicSiteIntel: tool({
      description: "Inspect a domain's technology stack, WHOIS, DNS, and SSL.",
      parameters: z.object({ domain: z.string(), mode: z.string().default("overview") }),
      execute: (params) => callSuprsonic("site-intel", params, opts),
    }),
    suprsonicScreenshot: tool({
      description: "Capture a rendered webpage screenshot via Suprsonic.",
      parameters: z.object({ url: z.string().url(), full_page: z.boolean().default(false) }),
      execute: (params) => callSuprsonic("screenshot", params, opts),
    }),
    suprsonicTranscribe: tool({
      description: "Transcribe audio, video, or YouTube URLs with speaker diarization.",
      parameters: z.object({ audio_url: z.string().url(), language: z.string().default("en") }),
      execute: (params) => callSuprsonic("transcribe", { ...params, speaker_labels: true }, opts),
    }),
    suprsonicTts: tool({
      description: "Convert text into natural speech audio via Suprsonic.",
      parameters: z.object({ text: z.string(), encoding: z.enum(["mp3", "linear16"]).default("mp3") }),
      execute: (params) => callSuprsonic("tts", params, opts),
    }),
    suprsonicGenerateImage: tool({
      description: "Generate an AI image from a text prompt via Suprsonic.",
      parameters: z.object({ prompt: z.string(), aspect_ratio: z.string().default("1:1") }),
      execute: (params) => callSuprsonic("images", params, opts),
    }),
  };
}

import { tool } from "ai";
import { z } from "zod";

const BASE_URL = "https://suprsonic.ai";
const UA = "vercel-ai-sdk-suprsonic-cookbook/0.1.0";

async function callSuprsonic(path: string, body: Record<string, unknown>) {
  const apiKey = (process.env.SUPRSONIC_API_KEY || "").trim();
  if (!apiKey) {
    throw new Error("Set SUPRSONIC_API_KEY (25 free credits at https://suprsonic.ai/get-api-key).");
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": UA,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Suprsonic ${path} failed with HTTP ${res.status}`);
  return res.json();
}

export const suprsonicTools = {
  searchWeb: tool({
    description: "Search Google Web, News, Scholar, Shopping, or Maps ($3/1k SERP).",
    parameters: z.object({
      query: z.string(),
      mode: z.enum(["serp", "ai", "deep"]).default("serp"),
      vertical: z.enum(["web", "news", "scholar", "shopping", "maps"]).default("web"),
      num_results: z.number().int().min(1).max(10).default(5),
    }),
    execute: async (params) => callSuprsonic("/v1/search", params),
  }),

  scrapeMarkdown: tool({
    description: "Extract clean Markdown from any URL ($1/1k fast, $5/1k JS).",
    parameters: z.object({
      url: z.string().url(),
      mode: z.enum(["fast", "standard", "thorough"]).default("fast"),
    }),
    execute: async ({ url, mode }) => callSuprsonic("/v1/scrape", { url, mode, output: "markdown" }),
  }),

  siteIntel: tool({
    description: "Inspect website tech stack, DNS, WHOIS, and headers ($2/1k).",
    parameters: z.object({
      domain: z.string(),
      mode: z.enum(["overview", "tech-stack", "dns", "whois"]).default("overview"),
    }),
    execute: async (params) => callSuprsonic("/v1/sites/intel", params),
  }),

  captureScreenshot: tool({
    description: "Capture a PNG screenshot of any URL ($15/1k).",
    parameters: z.object({
      url: z.string().url(),
      full_page: z.boolean().default(false),
    }),
    execute: async ({ url, full_page }) =>
      callSuprsonic("/v1/screenshots/capture", { url, width: 1280, height: 720, full_page }),
  }),

  verifyEmail: tool({
    description: "Verify work email deliverability via live SMTP ($6/1k).",
    parameters: z.object({ email: z.string().email() }),
    execute: async ({ email }) => callSuprsonic("/v1/emails/verify", { email }),
  }),

  synthesizeSpeech: tool({
    description: "Synthesize natural MP3 speech audio from text.",
    parameters: z.object({ text: z.string().min(1) }),
    execute: async ({ text }) => callSuprsonic("/v1/speech/synthesize", { text, encoding: "mp3" }),
  }),
};

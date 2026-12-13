// Copy into app/api/agent/route.ts in any Next.js App Router project.
import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";
import { suprsonicTools } from "./suprsonic-tools.js";

export async function POST(req: Request) {
  const { messages } = await req.json();
  const result = streamText({
    model: openai(process.env.OPENAI_MODEL || "gpt-4o-mini"),
    system: "You are a live web-grounded assistant powered by Suprsonic unified API tools.",
    messages,
    tools: suprsonicTools,
    maxSteps: 5,
  });
  return result.toDataStreamResponse();
}

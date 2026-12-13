import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { suprsonicTools } from "./suprsonic-tools.js";

async function main() {
  const prompt =
    process.argv.slice(2).join(" ") ||
    "Search for suprsonic.ai pricing and inspect suprsonic.ai site intel, then summarize in 4 bullet points.";
  const result = await generateText({
    model: openai(process.env.OPENAI_MODEL || "gpt-4o-mini"),
    tools: suprsonicTools,
    maxSteps: 4,
    prompt,
  });
  console.log(result.text);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

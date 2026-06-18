import Anthropic from "@anthropic-ai/sdk";

// Default to the most capable Claude model; override via HYPOFLOW_MODEL.
export const MODEL = process.env.HYPOFLOW_MODEL || "claude-opus-4-8";

let client: Anthropic | null = null;

export function getAnthropic(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to your environment to run edges.",
    );
  }
  if (!client) {
    client = new Anthropic();
  }
  return client;
}

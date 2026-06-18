import { promises as fs } from "fs";
import path from "path";

// Prompts are managed as external files under lib/ai/prompts/ (see SPEC.md).
const PROMPT_DIR = path.join(process.cwd(), "lib", "ai", "prompts");

const cache = new Map<string, string>();

export async function loadPrompt(name: string): Promise<string> {
  if (cache.has(name)) return cache.get(name)!;
  const file = path.join(PROMPT_DIR, name);
  const content = await fs.readFile(file, "utf8");
  cache.set(name, content);
  return content;
}

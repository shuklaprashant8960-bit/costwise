export const PROVIDERS = ["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Together"];
export const TASKS = ["chat", "classification", "summarisation", "code", "rag", "agentic"];
export const QUALITY = ["frontier", "good enough", "cheapest"];

export type Line = {
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task: string;
  quality: string;
  repeatedPct: number;
  batchPct: number;
};

export const emptyLine: Line = {
  provider: "OpenAI",
  model: "",
  requests: 0,
  inputTokens: 0,
  outputTokens: 0,
  task: "chat",
  quality: "good enough",
  repeatedPct: 0,
  batchPct: 0,
};

export function parseLines(raw: string | null): Line[] {
  try {
    const data: unknown = JSON.parse(raw ?? "");
    if (Array.isArray(data) && data.length > 0) {
      return data.map((item) => ({ ...emptyLine, ...item }));
    }
  } catch {
    // Bad or missing saved data: start fresh
  }
  return [emptyLine];
}
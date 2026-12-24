// $ per 1M tokens. level: 3 = frontier, 2 = good enough, 1 = cheapest
// Levels are a first guess: back them with benchmarks or docs later
export const MODELS: Model[] = [
  { id: "gpt-6.3-astra",provider: "openai", level: 3, input: 8, cached: 0.4, output: 40 },
  { id: "gpt-6.1-terra",provider: "openai", level: 2, input: 1, cached: 0.05, output: 5 },
  { id: "gpt-6-luna",provider: "openai", level: 1, input: 0.1, cached: 0.01, output: 0.5 },
  { id: "gpt-5.4-mini",provider: "openai", level: 2, input: 0.75, cached: 0.075, output: 4.5 },
    // Anthropic Claude models
  { id: "claude-opus-5-5", provider: "anthropic", level: 3, input: 4, cached: 0.2, output: 20 },
  { id: "claude-sonnet-5-5",provider: "anthropic", level: 2, input: 2, cached: 0.1, output: 10 },
  { id: "claude-haiku-5-5",provider: "anthropic", level: 1, input: 0.1, cached: 0.01, output: 0.5 },
    // Google Gemini models
  { id: "gemini-2.5-pro", provider: "google", level: 3, input: 1.25, cached: 0.125, output: 10 },
  { id: "gemini-2.5-flash",provider: "google", level: 2, input: 0.3, cached: 0.03, output: 2.5 },
  { id: "gemini-2.5-flash-lite",provider: "google", level: 1, input: 0.1, cached: 0.01, output: 0.4 },
    // DeepSeek models
  { id: "deepseek-reasoner",provider: "deepseek", level: 3, input: 0.55, cached: 0.14, output: 2.19 },
  { id: "deepseek-chat",provider: "deepseek", level: 2, input: 0.27, cached: 0.07, output: 1.10 },
    // Mistral models
  { id: "mistral-large-latest",provider: "mistral", level: 3, input: 2, cached: 0, output: 6 },
  { id: "mistral-small-latest",provider: "mistral", level: 1, input: 0.2, cached: 0, output: 0.6 },
];

export type Model = {
  id: string;
  provider: string;
  level: number;
  input: number;
  cached: number;
  output: number;
};
import { generateWithOpenAI } from "./openai";
import { generateWithDeepSeek } from "./deepseek";
import { generateWithGemini } from "./gemini";
import { generateWithMistral } from "./mistral";
import { generateWithAnthropic } from "./anthropic";
import { ProviderResponse } from "./types";

export async function generateWithProvider(
  provider: string,
  prompt: string,
  model: string
): Promise<ProviderResponse> {
  switch (provider) {
    case "openai":
      return generateWithOpenAI(prompt, model);

    case "deepseek":
      return generateWithDeepSeek(prompt, model);

    case "google":
      return generateWithGemini(prompt, model);

    case "mistral":
      return generateWithMistral(prompt, model);

    case "anthropic":
      return generateWithAnthropic(prompt, model);

    default:
      throw new Error(`Unsupported provider: ${provider}`);
  }
}
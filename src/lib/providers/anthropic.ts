import Anthropic from "@anthropic-ai/sdk";
import { ProviderResponse } from "./types";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function generateWithAnthropic(
  prompt: string,
  model: string
): Promise<ProviderResponse> {
  const response = await anthropic.messages.create({
    model,
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return {
    answer:
      response.content.find((block) => block.type === "text")?.text ?? "",
    inputTokens: response.usage.input_tokens,
    outputTokens: response.usage.output_tokens,
  };
}
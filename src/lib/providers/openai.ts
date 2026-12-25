import OpenAI from "openai";
import { ProviderResponse } from "./types";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateWithOpenAI(
  prompt: string,
  model: string
) : Promise<ProviderResponse>{
  const response = await openai.responses.create({
    model,
    input: prompt,
  });

  return {
    answer: response.output_text,
    inputTokens: response.usage?.input_tokens ?? 0,
    outputTokens: response.usage?.output_tokens ?? 0,
  };
}
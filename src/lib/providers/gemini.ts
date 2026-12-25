import { GoogleGenAI } from "@google/genai";
import { ProviderResponse } from "./types";


const gemini = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function generateWithGemini(
  prompt: string,
  model: string
) : Promise<ProviderResponse>{
  const response = await gemini.models.generateContent({
    model,
    contents: prompt,
  });

  return {
    answer: response.text ?? "",
    inputTokens: response.usageMetadata?.promptTokenCount ?? 0,
    outputTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
  };
}
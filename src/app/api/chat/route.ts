import { chooseModel } from "@/lib/router";
import { MODELS } from "@/lib/models";
import { calculateRequestCost } from "@/lib/cost";
import { getCachedResponse, saveCachedResponse } from "@/lib/cache";
import OpenAI from "openai";
import { NextResponse } from "next/server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
   const { prompt } = await req.json();

// 1. Validate prompt
if (!prompt || typeof prompt !== "string") {
  return NextResponse.json(
    { error: "Prompt is required" },
    { status: 400 }
  );
}

// 2. Ask CostWise to choose a model
const routingDecision = chooseModel({
  prompt,
  monthlyBudget: 50,
  spentThisMonth: 0,
  quality: "balanced",
});

// 3. Check whether a model was found
if (!routingDecision) {
  return NextResponse.json(
    { error: "No suitable AI model available within budget" },
    { status: 429 }
  );
}
    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );

    }
    const cacheKey = prompt.trim();

const cachedAnswer = getCachedResponse(cacheKey);

if (cachedAnswer) {
  return NextResponse.json({
  answer: cachedAnswer,
  cached: true,
  inputTokens: 0,
  outputTokens: 0,
  mode: "cache",
  cost: 0,
});
}

    let answer: string;
    let inputTokens = 0;
    let outputTokens = 0;
const selectedModel = MODELS.find(
  (model) => model.id === routingDecision.modelId
);
if (routingDecision.provider !== "openai") {
  return NextResponse.json(
    { error: `Provider ${routingDecision.provider} is not supported yet` },
    { status: 501 }
  );
}

if (process.env.COSTWISE_MOCK_AI === "true") {
  answer = `This is a mock response for: ${prompt}`;
} else {
  const response = await openai.responses.create({
    model: routingDecision.modelId,
    input: prompt,
  });

  answer = response.output_text;
  inputTokens = response.usage?.input_tokens ?? 0;
  outputTokens = response.usage?.output_tokens ?? 0;
}
const cost = selectedModel
  ? calculateRequestCost(
      inputTokens,
      outputTokens,
      selectedModel.input,
      selectedModel.output
    )
  : 0;
  saveCachedResponse(cacheKey, answer);

return NextResponse.json({
  answer,
  cached: false,
  mode: process.env.COSTWISE_MOCK_AI === "true" ? "mock" : "live",
  inputTokens,
  outputTokens,
  cost,
});
  } catch (error) {
    console.error("OpenAI API error:", error);

    return NextResponse.json(
      { error: "Failed to generate response" },
      { status: 500 }
    );
  }
}
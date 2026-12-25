import { generateWithProvider } from "@/lib/providers";
import { verifyApiKey } from "@/lib/api-key";
import { chooseModel } from "@/lib/router";
import { MODELS } from "@/lib/models";
import { calculateRequestCost } from "@/lib/cost";
import { getCachedResponse, saveCachedResponse } from "@/lib/cache";
import { NextResponse } from "next/server";
import { trackUsage } from "@/lib/usage";


export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");

if (!authHeader || !authHeader.startsWith("Bearer ")) {
  return NextResponse.json(
    { error: "API key required" },
    { status: 401 }
  );
}

const apiKey = authHeader.split(" ")[1];

const storedKey = await verifyApiKey(apiKey);

if (!storedKey) {
  return NextResponse.json(
    { error: "Invalid API key" },
    { status: 401 }
  );
}

const userId = storedKey.userId;
   const { prompt } = await req.json();

// 1. Validate prompt
if (!prompt || typeof prompt !== "string") {
  return NextResponse.json(
    { error: "Prompt is required" },
    { status: 400 }
  );
}
if (prompt.length > 10000) {
  return NextResponse.json(
    { error: "Prompt is too long. Maximum 10000 characters allowed." },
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
  const cacheKey = `${userId}:${prompt.trim()}`;

const cachedAnswer = getCachedResponse(cacheKey);

if (cachedAnswer) {
  return NextResponse.json({
    answer: cachedAnswer.answer,
    cached: true,
    inputTokens: 0,
    outputTokens: 0,
    mode: "cache",
    cost: 0,
    provider: cachedAnswer.provider,
    model: cachedAnswer.model,
    routingReason: cachedAnswer.routingReason,
  });
}

    let answer: string;
    let inputTokens = 0;
    let outputTokens = 0;
const selectedModel = MODELS.find(
  (model) => model.id === routingDecision.modelId
);

if (process.env.COSTWISE_MOCK_AI === "true") {
  answer = `This is a mock response for: ${prompt}`;
} else {
  const result = await generateWithProvider(
    routingDecision.provider,
    prompt,
    routingDecision.modelId
  );

  answer = result.answer;
  inputTokens = result.inputTokens;
  outputTokens = result.outputTokens;
}
const cost = selectedModel
  ? calculateRequestCost(
      inputTokens,
      outputTokens,
      selectedModel.input,
      selectedModel.output
    )
  : 0;

saveCachedResponse(
  cacheKey,
  answer,
  routingDecision.provider,
  routingDecision.modelId,
  routingDecision.reason
);
await trackUsage({
  userId,
  provider: routingDecision.provider,
  model: routingDecision.modelId,
  inputTokens,
  outputTokens,
  cost,
});

return NextResponse.json({
  answer,
  cached: false,
  mode: process.env.COSTWISE_MOCK_AI === "true" ? "mock" : "live",
  inputTokens,
  outputTokens,
  cost,
  provider: routingDecision.provider,
  model: routingDecision.modelId,
  routingReason: routingDecision.reason,
});
  } catch (error) {
    console.error("Provider API error:", error);

    return NextResponse.json(
      { error: "Failed to generate response" },
      { status: 500 }
    );
  }
}
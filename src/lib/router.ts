import { MODELS } from "./models";
type RoutingInput = {
  prompt: string;
  monthlyBudget: number;
  spentThisMonth: number;
  quality: "economy" | "balanced" | "high";
};
type RoutingResult = {
  modelId: string;
  provider: string;
  reason: string;
};
function getRequiredLevel(quality: RoutingInput["quality"]) {
  if (quality === "economy") return 1;
  if (quality === "balanced") return 2;
  return 3;
}

function getRemainingBudget(input: RoutingInput) {
  return input.monthlyBudget - input.spentThisMonth;
}

export function chooseModel(input: RoutingInput): RoutingResult | null {
  const requiredLevel = getRequiredLevel(input.quality);
  const remainingBudget = getRemainingBudget(input);
  const estimatedInputTokens = Math.ceil(input.prompt.length / 4);
const estimatedOutputTokens = 500;
  if (remainingBudget <= 0) {
  return null;
}

  const suitableModels = MODELS.filter((model) => {
    return model.level >= requiredLevel;
  });

 const sortedModels = [...suitableModels].sort((a, b) => {
  const costA =
    (estimatedInputTokens / 1_000_000) * a.input +
    (estimatedOutputTokens / 1_000_000) * a.output;

  const costB =
    (estimatedInputTokens / 1_000_000) * b.input +
    (estimatedOutputTokens / 1_000_000) * b.output;

  return costA - costB;
});
for (const model of sortedModels) {
  const estimatedCost =
    (estimatedInputTokens / 1_000_000) * model.input +
    (estimatedOutputTokens / 1_000_000) * model.output;

  if (estimatedCost <= remainingBudget) {
    return {
        provider: String(model.provider),
        modelId: model.id,
        reason: "Selected the cheapest suitable model within budget.",
    };
  }
}
return null;
}

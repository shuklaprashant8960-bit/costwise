import type { Line } from "./lines";
import { MODELS, type Model } from "./models";

const LEVEL: Record<string, number> = { frontier: 3, "good enough": 2, cheapest: 1 };
const BATCH_DISCOUNT = 0.5;

function share(percent: number) {
  return Math.min(Math.max(percent, 0), 100) / 100;
}

export function monthlyCost(line: Line, model: Model, repeated = 0, batch = 0) {
  const inputM = (line.requests * line.inputTokens) / 1_000_000;
  const outputM = (line.requests * line.outputTokens) / 1_000_000;
  const inputCost = inputM * ((1 - repeated) * model.input + repeated * model.cached);
  const outputCost = outputM * model.output;
  return (inputCost + outputCost) * (1 - batch * BATCH_DISCOUNT);
}

export function analyse(line: Line) {
  const current = MODELS.find((m) => m.id === line.model);
  if (!current) return null;

  const options = MODELS.filter((m) => m.level >= (LEVEL[line.quality] ?? 3))
    .map((m) => ({ model: m, cost: monthlyCost(line, m) }))
    .sort((a, b) => a.cost - b.cost);

  const now = monthlyCost(line, current);
  const best = options[0] && options[0].cost < now ? options[0].model : current;

  // Order: change model, then caching, then batch. No double counting.
  const afterModel = monthlyCost(line, best);
  const afterCache = monthlyCost(line, best, share(line.repeatedPct));
  const final = monthlyCost(line, best, share(line.repeatedPct), share(line.batchPct));

  return {
    now,
    best,
    final,
    options: options.slice(0, 3),
    savings: {
      model: now - afterModel,
      caching: afterModel - afterCache,
      batch: afterCache - final,
      total: now - final,
    },
  };
}
export function calculateRequestCost(
  inputTokens: number,
  outputTokens: number,
  inputPrice: number,
  outputPrice: number
) {
  const inputCost = (inputTokens / 1_000_000) * inputPrice;
  const outputCost = (outputTokens / 1_000_000) * outputPrice;

  return inputCost + outputCost;
}
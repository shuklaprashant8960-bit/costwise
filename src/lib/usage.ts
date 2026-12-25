import { db } from "@/prisma/db";

type TrackUsageParams = {
  userId: number;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  cost: number;
};

export async function trackUsage(data: TrackUsageParams) {
  await db.orm.public.Usage.create({
    userId: data.userId,
    provider: data.provider,
    model: data.model,
    inputTokens: data.inputTokens,
    outputTokens: data.outputTokens,
    cost: data.cost,
  });
}
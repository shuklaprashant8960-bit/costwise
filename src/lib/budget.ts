import { db } from "@/prisma/db";

export async function getUserBudget(userId: number) {
  const budget = await db.orm.public.Budget
    .where({ userId })
    .first();

  return budget;
}
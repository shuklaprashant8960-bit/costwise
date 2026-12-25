import crypto from "crypto";
import { db } from "@/prisma/db";

export function generateApiKey() {
  return "cw_live_" + crypto.randomBytes(32).toString("hex");
}
export function hashApiKey(apiKey: string) {
  return crypto
    .createHash("sha256")
    .update(apiKey)
    .digest("hex");
}
export async function saveApiKey(
  userId: number,
  name: string
) {
  const apiKey = generateApiKey();
  const keyHash = hashApiKey(apiKey);

  await db.orm.public.ApiKey.create({
    name,
    keyHash,
    userId,
  });

  return apiKey;
}
export async function verifyApiKey(apiKey: string) {
  const keyHash = hashApiKey(apiKey);

  const storedKey = await db.orm.public.ApiKey
    .where({ keyHash })
    .first();

  return storedKey;
}
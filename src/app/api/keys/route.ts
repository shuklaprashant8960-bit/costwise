import { verifyAuth } from "@/lib/auth";
import { saveApiKey } from "@/lib/api-key";
import { NextResponse } from "next/server";
import { db } from "@/prisma/db";
import { z } from "zod";

const createKeySchema = z.object({
  name: z.string().trim().min(2).max(50),
});
export async function POST(req: Request) {
  const decoded = verifyAuth(req);

  if (!decoded) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createKeySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const apiKey = await saveApiKey(
      decoded.userId,
      parsed.data.name
    );

    return NextResponse.json(
      {
        message: "API key created successfully",
        apiKey,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("API key creation error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  
}
}
export async function GET(req: Request) {
  const decoded = verifyAuth(req);

  if (!decoded) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }
 const keys = await db.orm.public.ApiKey
  .where({ userId: decoded.userId })
  .select("id", "name", "createdAt")
  .all();
  return NextResponse.json({ keys });
}

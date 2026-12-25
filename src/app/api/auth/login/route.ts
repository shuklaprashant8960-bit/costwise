import { db } from "@/prisma/db";
import bcrypt from "bcrypt";
import { z } from "zod";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    let body: unknown;

try {
  body = await req.json();
} catch {
  return NextResponse.json(
    { error: "Invalid JSON" },
    { status: 400 }
  );
}

    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const user = await db.orm.public.User
  .where({ email })
  .first();

if (!user) {
  return NextResponse.json(
    { error: "Invalid email or password" },
    { status: 401 }
  );
}
const isPasswordValid = await bcrypt.compare(
  password,
  user.passwordHash
);

if (!isPasswordValid) {
  return NextResponse.json(
    { error: "Invalid email or password" },
    { status: 401 }
  );
}
const token = jwt.sign(
  { userId: user.id },
  process.env.JWT_SECRET!,
  { expiresIn: 86400 }
);
return NextResponse.json({
  message: "Login successful",
  token,
  user: {
    id: user.id,
    name: user.name,
    email: user.email,
  },
});

  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
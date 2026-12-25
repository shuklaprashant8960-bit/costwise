import { db } from "@/prisma/db";
import bcrypt from "bcrypt";
import { z } from "zod";
import { NextResponse } from "next/server";

const registerSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8),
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
const parsed = registerSchema.safeParse(body);

if (!parsed.success) {
  return NextResponse.json(
    { error: parsed.error.flatten().fieldErrors },
    { status: 400 }
  );
}

const { name, email, password } = parsed.data;

const existingUser = await db.orm.public.User
  .where({ email })
  .first();

 


if (existingUser) {
  return NextResponse.json(
    { error: "Email already registered" },
    { status: 409 }
  );
}

const passwordHash = await bcrypt.hash(password, 12);
const user = await db.orm.public.User.create({
  name,
  email,
  passwordHash,
});

return NextResponse.json(
  {
    message: "User registered successfully",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  },
  { status: 201 }
);

  } catch (error) {
  console.error("Registration error:", error);
  console.error("Registration error:", error);
console.error("Error properties:", Object.getOwnPropertyNames(error));

  return NextResponse.json(
    { error: "Internal server error" },
    { status: 500 }
  );
}
}

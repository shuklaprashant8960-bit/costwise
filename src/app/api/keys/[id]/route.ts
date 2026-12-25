import { verifyAuth } from "@/lib/auth";
import { db } from "@/prisma/db";
import { NextResponse } from "next/server";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const decoded = verifyAuth(req);

  if (!decoded) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const { id } = await params;
const keyId = Number(id);

if (!Number.isInteger(keyId) || keyId <= 0) {
  return NextResponse.json(
    { error: "Invalid API key ID" },
    { status: 400 }
  );
}
const deletedKey = await db.orm.public.ApiKey
  .where({
    id: keyId,
    userId: decoded.userId,
  })
  .deleteFirst();

if (!deletedKey) {
  return NextResponse.json(
    { error: "API key not found" },
    { status: 404 }
  );
}

return NextResponse.json({
  message: "API key revoked successfully",
});
}

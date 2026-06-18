import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import {
  generatePassword,
  generateUserId,
  hashPassword,
} from "@/lib/crypto";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user?.isAdmin) return null;
  return user;
}

// Bulk-issue accounts from a list of names. Returns plaintext passwords ONCE so
// the admin can download a CSV — they are not recoverable afterwards.
export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const { names } = (await request.json()) as { names: string[] };
  const clean = (names ?? [])
    .map((n) => n.trim())
    .filter((n) => n.length > 0);
  if (clean.length === 0) {
    return NextResponse.json({ error: "名前が空です" }, { status: 400 });
  }

  const created: { id: string; name: string; password: string }[] = [];
  for (const name of clean) {
    const id = generateUserId();
    const password = generatePassword();
    await prisma.user.create({
      data: { id, name, password: hashPassword(password) },
    });
    created.push({ id, name, password });
  }
  return NextResponse.json({ created });
}

// Bulk-delete all non-admin accounts (post-exercise cleanup).
export async function DELETE() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const result = await prisma.user.deleteMany({ where: { isAdmin: false } });
  return NextResponse.json({ deleted: result.count });
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const users = await prisma.user.findMany({
      orderBy: [{ role: "asc" }, { email: "asc" }],
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return NextResponse.json({ users });
  } catch (err) {
    console.error("GET /api/admin/users error:", err);
    return NextResponse.json({ error: "Failed to load accounts" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    let userId = req.nextUrl.searchParams.get("id") || "";
    if (!userId) {
      const body = await req.json().catch(() => ({}));
      userId = typeof body.userId === "string" ? body.userId : "";
    }

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const currentUserId =
      (session as { userId?: string; id?: string; sub?: string }).userId ??
      (session as { userId?: string; id?: string; sub?: string }).id ??
      (session as { userId?: string; id?: string; sub?: string }).sub;

    if (currentUserId && userId === currentUserId) {
      return NextResponse.json({ error: "You cannot delete your own active admin account." }, { status: 400 });
    }

    const target = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, role: true },
    });

    if (!target) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    if (target.role === "ADMIN") {
      return NextResponse.json({ error: "Admin accounts cannot be deleted here." }, { status: 403 });
    }

    await prisma.$transaction(async (tx) => {

        await tx.user.delete({ where: { id: targetId } });
      });

    return NextResponse.json({ deleted: true, id: userId, email: target.email });
  } catch (err) {
    console.error("DELETE /api/admin/users error:", err);
    return NextResponse.json(
      { error: "Failed to delete account (check related records/foreign keys)." },
      { status: 500 }
    );
  }
}

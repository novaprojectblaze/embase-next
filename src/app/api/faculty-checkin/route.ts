import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "FACULTY") {
      return NextResponse.json({ error: "Only faculty can check in." }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const today = getTodayDateString();
    const requestedDate = String(body.date || today).trim();

    if (requestedDate !== today) {
      return NextResponse.json(
        { error: `Faculty can only check in on the current date (${today}).` },
        { status: 400 }
      );
    }

    await prisma.facultyCheckIn.upsert({
      where: { userId_date: { userId: session.userId, date: today } },
      update: {},
      create: { userId: session.userId, date: today },
    });

    const checkIns = await prisma.facultyCheckIn.findMany({
      where: { userId: session.userId },
      select: { id: true, date: true },
      orderBy: { date: "desc" },
    });

    return NextResponse.json({ checkIns });
  } catch (err) {
    console.error("Faculty check-in error:", err);
    return NextResponse.json({ error: "Check-in failed." }, { status: 500 });
  }
}
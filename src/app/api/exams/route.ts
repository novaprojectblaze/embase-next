import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const exams = await prisma.exam.findMany({
    include: {
      course: { select: { code: true, title: true, term: true } },
      createdBy: { select: { name: true, role: true } },
    },
    orderBy: [{ examDate: "asc" }, { examTime: "asc" }],
  });

  return NextResponse.json({ exams });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "FACULTY" && session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only faculty and admin can create upcoming exams." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const title = String(body.title || "").trim();
    const courseId = String(body.courseId || "").trim();
    const examDate = String(body.examDate || "").trim();
    const examTime = String(body.examTime || "").trim();
    const venue = String(body.venue || "").trim();
    const maxMarks = Number(body.maxMarks || 100);

    if (!title || !courseId || !/^\d{4}-\d{2}-\d{2}$/.test(examDate) || !examTime || !venue) {
      return NextResponse.json(
        { error: "Title, course, date (YYYY-MM-DD), time, and venue are required." },
        { status: 400 }
      );
    }

    const exam = await prisma.exam.create({
      data: {
        title,
        courseId,
        examDate,
        examTime,
        venue,
        maxMarks: Number.isFinite(maxMarks) && maxMarks > 0 ? Math.round(maxMarks) : 100,
        createdById: session.userId,
      },
      include: {
        course: { select: { code: true, title: true, term: true } },
        createdBy: { select: { name: true, role: true } },
      },
    });

    return NextResponse.json({ exam }, { status: 201 });
  } catch (err) {
    console.error("Create exam error:", err);
    return NextResponse.json(
      { error: "Could not create exam." },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function computeGrade(pct: number): string {
  if (pct < 40) return "F";
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  return "C";
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "FACULTY" && session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only faculty and admin can enter exam marks." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const examId = String(body.examId || "").trim();
    const exam = examId
      ? await prisma.exam.findUnique({ where: { id: examId } })
      : null;

    if (!exam) {
      return NextResponse.json(
        { error: "Please select a valid exam from Upcoming Exams." },
        { status: 400 }
      );
    }

    const entries: Array<{ enrollmentId: string; marksObtained: number }> = Array.isArray(body.entries)
      ? body.entries
      : [];

    if (entries.length === 0) {
      return NextResponse.json(
        { error: "Enter obtained marks for at least one student." },
        { status: 400 }
      );
    }

    const updatedEnrollments = [];

    for (const item of entries) {
      const enrollmentId = String(item.enrollmentId || "").trim();
      const marksObtained = Number(item.marksObtained);
      if (
        !enrollmentId ||
        !Number.isFinite(marksObtained) ||
        marksObtained < 0 ||
        marksObtained > exam.maxMarks
      ) {
        return NextResponse.json(
          { error: `Marks must be between 0 and ${exam.maxMarks}.` },
          { status: 400 }
        );
      }

      const pct = (marksObtained / exam.maxMarks) * 100;
      const passed = pct >= 40;

      const existingMark = await prisma.examMark.findFirst({
        where: { enrollmentId, examId: exam.id },
      });

      if (existingMark) {
        await prisma.examMark.update({
          where: { id: existingMark.id },
          data: {
            examTitle: exam.title,
            marksObtained,
            maxMarks: exam.maxMarks,
            passed,
            recordedById: session.userId,
          },
        });
      } else {
        await prisma.examMark.create({
          data: {
            enrollmentId,
            examId: exam.id,
            examTitle: exam.title,
            marksObtained,
            maxMarks: exam.maxMarks,
            passed,
            recordedById: session.userId,
          },
        });
      }

      const allMarks = await prisma.examMark.findMany({ where: { enrollmentId } });
      const avgPct =
        allMarks.length > 0
          ? allMarks.reduce((acc, m) => acc + (m.marksObtained / m.maxMarks) * 100, 0) /
            allMarks.length
          : pct;
      const anyFailed = allMarks.some((m) => !m.passed);
      const nextGrade = anyFailed ? "F" : computeGrade(avgPct);

      const updated = await prisma.enrollment.update({
        where: { id: enrollmentId },
        data: { grade: nextGrade },
        include: {
          course: { select: { id: true, code: true, title: true, credits: true, term: true, department: true } },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              department: true,
              semester: true,
              hasArrears: true,
              arrearsNote: true,
            },
          },
          records: { select: { id: true, date: true, status: true }, orderBy: { date: "desc" } },
          marks: {
            select: {
              id: true,
              examId: true,
              examTitle: true,
              marksObtained: true,
              maxMarks: true,
              passed: true,
              createdAt: true,
            },
            orderBy: { createdAt: "desc" },
          },
        },
      });

      updatedEnrollments.push({
        ...updated,
        marks: updated.marks.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() })),
      });
    }

    return NextResponse.json({ enrollments: updatedEnrollments }, { status: 201 });
  } catch (err) {
    console.error("Save marks error:", err);
    return NextResponse.json({ error: "Failed to save exam marks." }, { status: 500 });
  }
}
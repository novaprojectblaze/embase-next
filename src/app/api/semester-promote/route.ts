import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureDepartmentCoursesAndEnrollUser } from "@/lib/dept-courses";
import { ensureStudentTwoSemesterFees } from "@/lib/student-fees";

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "FACULTY" && session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only faculty and admin can publish semester results and promote students." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const targetDepartment =
      typeof body.department === "string" && body.department.trim()
        ? body.department.trim()
        : session.role === "FACULTY"
        ? session.department || undefined
        : undefined;

    const students = await prisma.user.findMany({
      where: {
        role: "STUDENT",
        ...(targetDepartment ? { department: targetDepartment } : {}),
      },
      include: {
        enrollments: {
          include: {
            course: { select: { code: true, title: true } },
            marks: true,
          },
        },
      },
    });

    for (const student of students) {
      const failedItems: string[] = [];
      for (const enr of student.enrollments) {
        for (const m of enr.marks) {
          if (!m.passed) {
            failedItems.push(`${enr.course.code} (${m.examTitle})`);
          }
        }
      }

      const hasArrears = failedItems.length > 0;
      const arrearsNote = hasArrears
        ? `Arrears in: ${Array.from(new Set(failedItems)).join(", ")}`
        : null;

      const currentSem = Math.max(1, Math.min(8, Number(student.semester ?? 1)));
      const nextSem = currentSem < 8 ? currentSem + 1 : 8;

      await prisma.user.update({
        where: { id: student.id },
        data: {
          semester: nextSem,
          hasArrears,
          arrearsNote,
        },
      });

      await ensureDepartmentCoursesAndEnrollUser(student.id, student.department, nextSem);
      await ensureStudentTwoSemesterFees(
        student.id,
        nextSem,
        student.isHostel,
        student.usesCollegeBus
      );
    }

    return NextResponse.json({
      ok: true,
      promotedCount: students.length,
    });
  } catch (err) {
    console.error("Semester promotion error:", err);
    return NextResponse.json(
      { error: "Failed to promote students." },
      { status: 500 }
    );
  }
}
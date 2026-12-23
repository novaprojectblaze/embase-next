import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const assignments = await prisma.classAdvisorAssignment.findMany({
      include: {
        advisor: {
          select: {
            id: true,
            name: true,
            email: true,
            department: true,
            codeId: true,
          },
        },
      },
      orderBy: [{ department: "asc" }, { academicYear: "asc" }],
    });

    return NextResponse.json({ assignments });
  } catch (err) {
    console.error("Get class advisors error:", err);
    return NextResponse.json(
      { error: "Failed to load class advisor assignments." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only Admin can assign Class Advisors." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const department = String(body.department || "").trim();
    const academicYear = Math.max(1, Math.min(4, Math.round(Number(body.academicYear || 1))));
    const advisorId = String(body.advisorId || "").trim();

    if (!department || !advisorId) {
      return NextResponse.json(
        { error: "Department and faculty advisor are required." },
        { status: 400 }
      );
    }

    const faculty = await prisma.user.findUnique({
      where: { id: advisorId },
      select: { id: true, name: true, email: true, role: true, department: true, codeId: true },
    });

    if (!faculty || faculty.role !== "FACULTY") {
      return NextResponse.json(
        { error: "Selected user is not a valid faculty member." },
        { status: 400 }
      );
    }

    if (faculty.department !== department) {
      return NextResponse.json(
        { error: "Class Advisor must belong to the same department." },
        { status: 400 }
      );
    }

    const assignment = await prisma.classAdvisorAssignment.upsert({
      where: {
        department_academicYear: {
          department,
          academicYear,
        },
      },
      update: { advisorId: faculty.id },
      create: {
        department,
        academicYear,
        advisorId: faculty.id,
      },
      include: {
        advisor: {
          select: {
            id: true,
            name: true,
            email: true,
            department: true,
            codeId: true,
          },
        },
      },
    });

    return NextResponse.json({ assignment });
  } catch (err) {
    console.error("Assign class advisor error:", err);
    return NextResponse.json(
      { error: "Failed to assign Class Advisor." },
      { status: 500 }
    );
  }
}
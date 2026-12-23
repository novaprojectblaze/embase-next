import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { ensureDepartmentCoursesAndEnrollUser } from "@/lib/dept-courses";
import { ensureStudentTwoSemesterFees } from "@/lib/student-fees";

const FACULTY_PASSCODE = "122333";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "STUDENT").toUpperCase();
    const passcode = String(body.passcode || "").trim();

    const department = String(body.department || "").trim() || "AI&DS";
    const rawSem = Number(body.semester ?? 1);
    const semester =
      role === "STUDENT"
        ? Number.isFinite(rawSem)
          ? Math.max(1, Math.min(8, Math.round(rawSem)))
          : 1
        : null;

    const isHostel = role === "STUDENT" ? Boolean(body.isHostel) : false;
    const usesCollegeBus =
      role === "STUDENT" && !isHostel ? Boolean(body.usesCollegeBus) : false;

    const phone = String(body.phone || "").trim() || null;
    const address = String(body.address || "").trim() || null;
    const dateOfBirth = String(body.dateOfBirth || "").trim() || null;
    const guardianName = String(body.guardianName || "").trim() || null;
    const codeId = String(body.codeId || "").trim() || null;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    if (role !== "STUDENT" && role !== "FACULTY") {
      return NextResponse.json(
        { error: "Public sign-up is only allowed for Student and Faculty roles." },
        { status: 403 }
      );
    }

    if (role === "FACULTY" && passcode !== FACULTY_PASSCODE) {
      return NextResponse.json(
        { error: "Invalid faculty passcode. Enter a valid passcode to create a faculty account." },
        { status: 401 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        department,
        semester,
        isHostel,
        usesCollegeBus,
        phone,
        address,
        dateOfBirth,
        guardianName: role === "STUDENT" ? guardianName : null,
        codeId,
      },
    });

    if (role === "STUDENT") {
      await ensureDepartmentCoursesAndEnrollUser(user.id, department, semester);
      await ensureStudentTwoSemesterFees(user.id, semester ?? 1, isHostel, usesCollegeBus, {
        isGovernmentQuota: Boolean(body?.isGovernmentQuota ?? true),
        isFirstGraduate: Boolean(body?.isFirstGraduate ?? false),
      });
    }

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role === "FACULTY" ? "FACULTY" : "STUDENT",
      department: user.department,
    });

    const res = NextResponse.json({ ok: true, role: user.role }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json(
      { error: "Unable to create account." },
      { status: 500 }
    );
  }
}
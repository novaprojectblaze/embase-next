import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildOrRefreshDepartmentTimetable } from "@/lib/calendar-timetable";

const DEPTS = ["AI&DS", "ECE", "EEE", "CSE", "IT", "FT", "CIVIL", "MECHANICAL", "MBA"];

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only Admin can add or scan academic calendars." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const semester = Math.max(1, Math.min(8, Math.round(Number(body.semester || 1))));
    const date = String(body.date || "").trim();
    const dayLabel = String(body.dayLabel || "").trim() || "Working Day";
    const particulars = String(body.particulars || "").trim();
    const isWorkingDay = Boolean(body.isWorkingDay);
    const workingDayNo =
      body.workingDayNo !== undefined && body.workingDayNo !== null && String(body.workingDayNo) !== ""
        ? Number(body.workingDayNo)
        : null;
    const scanImageUrl =
      typeof body.scanImageUrl === "string" && body.scanImageUrl.startsWith("data:image/")
        ? body.scanImageUrl
        : null;

    if (!date || !particulars) {
      return NextResponse.json(
        { error: "Date and particulars are required to add a calendar entry." },
        { status: 400 }
      );
    }

    if (scanImageUrl && scanImageUrl.length > 2_500_000) {
      return NextResponse.json(
        { error: "Scanned calendar image must be under 2 MB." },
        { status: 400 }
      );
    }

    const entry = await prisma.academicCalendarEntry.upsert({
      where: { semester_date: { semester, date } },
      update: {
        title: `Semester ${semester} - ${particulars}`,
        dayLabel,
        particulars,
        isWorkingDay,
        workingDayNo,
        ...(scanImageUrl ? { scanImageUrl } : {}),
      },
      create: {
        semester,
        title: `Semester ${semester} - ${particulars}`,
        date,
        dayLabel,
        particulars,
        isWorkingDay,
        workingDayNo,
        scanImageUrl,
      },
    });

    for (const dept of DEPTS) {
      await buildOrRefreshDepartmentTimetable(dept, semester);
    }

    return NextResponse.json({ entry }, { status: 201 });
  } catch (err) {
    console.error("Academic calendar save error:", err);
    return NextResponse.json(
      { error: "Could not save academic calendar entry." },
      { status: 500 }
    );
  }
}
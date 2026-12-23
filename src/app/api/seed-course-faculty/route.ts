import { NextResponse } from "next/server";
import { seedFacultyForAllCourses } from "@/lib/course-faculty-seed";

export async function POST() {
  try {
    const directory = await seedFacultyForAllCourses();
    return NextResponse.json({
      ok: true,
      totalAccounts: directory.length,
      directory,
    });
  } catch (err) {
    console.error("Seed course faculty error:", err);
    return NextResponse.json(
      { error: "Failed to seed course faculty accounts." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const directory = await seedFacultyForAllCourses();
    return NextResponse.json({
      ok: true,
      totalAccounts: directory.length,
      directory,
    });
  } catch (err) {
    console.error("Fetch course faculty error:", err);
    return NextResponse.json(
      { error: "Failed to load course faculty accounts." },
      { status: 500 }
    );
  }
}
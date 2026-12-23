import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";

export async function POST(_req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(
    { error: "Student attendance tracking has been removed." },
    { status: 410 }
  );
}
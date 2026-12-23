import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();
    const targetScope = String(body.targetScope || "").trim();
    const recipientId = body.recipientId ? String(body.recipientId).trim() : null;

    if (!subject || !message || !targetScope) {
      return NextResponse.json(
        { error: "Subject, message, and recipient target are required." },
        { status: 400 }
      );
    }

    // Role-based target validation
    if (session.role === "STUDENT") {
      if (targetScope !== "DEPT_FACULTY_AND_ADMIN") {
        return NextResponse.json(
          { error: "Students can only report queries to department faculty and admin." },
          { status: 403 }
        );
      }
    } else if (session.role === "FACULTY") {
      const allowed = ["ALL_DEPT_STUDENTS", "SPECIFIC_STUDENT", "ADMIN"];
      if (!allowed.includes(targetScope)) {
        return NextResponse.json({ error: "Invalid recipient target for faculty." }, { status: 403 });
      }
      if (targetScope === "SPECIFIC_STUDENT" && !recipientId) {
        return NextResponse.json({ error: "Select a student." }, { status: 400 });
      }
    } else if (session.role === "ADMIN") {
      const allowed = ["ALL_STUDENTS", "SPECIFIC_STUDENT", "ALL_FACULTY", "SPECIFIC_FACULTY"];
      if (!allowed.includes(targetScope)) {
        return NextResponse.json({ error: "Invalid recipient target for admin." }, { status: 403 });
      }
      if (
        (targetScope === "SPECIFIC_STUDENT" || targetScope === "SPECIFIC_FACULTY") &&
        !recipientId
      ) {
        return NextResponse.json({ error: "Select a recipient." }, { status: 400 });
      }
    }

    const created = await prisma.queryMessage.create({
      data: {
        senderId: session.userId,
        subject,
        message,
        targetScope,
        targetDepartment: session.department || null,
        recipientId:
          targetScope === "SPECIFIC_STUDENT" || targetScope === "SPECIFIC_FACULTY"
            ? recipientId
            : null,
      },
      include: {
        sender: { select: { id: true, name: true, role: true, department: true } },
        recipient: { select: { id: true, name: true, role: true, department: true } },
      },
    });

    return NextResponse.json(
      {
        query: {
          ...created,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create query error:", err);
    return NextResponse.json({ error: "Failed to send query." }, { status: 500 });
  }
}

export async function PATCH() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.queryMessage.updateMany({
      where: { isRead: false, senderId: { not: session.userId } },
      data: { isRead: true },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Mark notifications read error:", err);
    return NextResponse.json({ error: "Failed to mark read." }, { status: 500 });
  }
}
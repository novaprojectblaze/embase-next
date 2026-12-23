import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const enrollmentId = String(body.enrollmentId || "").trim();
    if (!enrollmentId) {
      return NextResponse.json({ error: "Enrollment ID is required." }, { status: 400 });
    }

    const existing = await prisma.enrollment.findUnique({
      where: { id: enrollmentId },
      include: { user: { select: { id: true, department: true } } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Enrollment not found." }, { status: 404 });
    }

    if (session.role === "STUDENT" && existing.userId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data: { feeStatus?: string; receiptUrl?: string | null } = {};

    if ("receiptUrl" in body) {
      const receipt = body.receiptUrl;
      if (typeof receipt === "string" && receipt.length > 0) {
        if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(receipt)) {
          return NextResponse.json(
            { error: "Please upload a valid receipt image (PNG, JPG, WEBP)." },
            { status: 400 }
          );
        }
        if (receipt.length > 2_500_000) {
          return NextResponse.json(
            { error: "Receipt image must be under 2 MB." },
            { status: 400 }
          );
        }
        data.receiptUrl = receipt;
        data.feeStatus = "Paid";
      }
    }

    if ("feeStatus" in body && typeof body.feeStatus === "string") {
      data.feeStatus = body.feeStatus === "Paid" ? "Paid" : "Pending";
    }

    const updated = await prisma.enrollment.update({
      where: { id: enrollmentId },
      data,
      select: { id: true, feeStatus: true, receiptUrl: true },
    });

    return NextResponse.json({ enrollment: updated });
  } catch (err) {
    console.error("Enrollment update error:", err);
    return NextResponse.json({ error: "Could not update fee record." }, { status: 500 });
  }
}
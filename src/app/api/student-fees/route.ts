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
    const feeId = String(body.feeId || "").trim();
    if (!feeId) {
      return NextResponse.json({ error: "Fee ID is required." }, { status: 400 });
    }

    const existing = await prisma.studentFee.findUnique({ where: { id: feeId } });
    if (!existing) {
      return NextResponse.json({ error: "Fee record not found." }, { status: 404 });
    }

    if (session.role === "STUDENT" && existing.userId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data: { feeStatus?: string; receiptUrl?: string | null } = {};

    if ("receiptUrl" in body && typeof body.receiptUrl === "string" && body.receiptUrl.length > 0) {
      if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(body.receiptUrl)) {
        return NextResponse.json(
          { error: "Please upload a valid receipt image (PNG, JPG, WEBP)." },
          { status: 400 }
        );
      }
      if (body.receiptUrl.length > 2_500_000) {
        return NextResponse.json(
          { error: "Receipt image must be under 2 MB." },
          { status: 400 }
        );
      }
      data.receiptUrl = body.receiptUrl;
      data.feeStatus = "Paid";
    }

    if ("feeStatus" in body && typeof body.feeStatus === "string") {
      data.feeStatus = body.feeStatus === "Paid" ? "Paid" : "Pending";
    }

    const updated = await prisma.studentFee.update({
      where: { id: feeId },
      data,
      select: {
        id: true,
        semesterPair: true,
        feeType: true,
        amount: true,
        feeStatus: true,
        receiptUrl: true,
      },
    });

    return NextResponse.json({ fee: updated });
  } catch (err) {
    console.error("Student fee update error:", err);
    return NextResponse.json({ error: "Could not update fee record." }, { status: 500 });
  }
}
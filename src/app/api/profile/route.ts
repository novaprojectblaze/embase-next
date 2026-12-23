import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function sanitizeDocUrl(val: unknown): string | null | undefined {
  if (val === undefined) return undefined;
  if (val === null || val === "") return null;
  if (
    typeof val === "string" &&
    (val.startsWith("data:image/") || val.startsWith("data:application/pdf"))
  ) {
    return val;
  }
  return undefined;
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const dataToUpdate: Record<string, string | null> = {};

    if (body.avatarUrl !== undefined) {
      if (body.avatarUrl === null || body.avatarUrl === "") {
        dataToUpdate.avatarUrl = null;
      } else if (typeof body.avatarUrl === "string" && body.avatarUrl.startsWith("data:image/")) {
        if (body.avatarUrl.length > 1600000) {
          return NextResponse.json(
            { error: "Profile image must be under 1.2 MB." },
            { status: 400 }
          );
        }
        dataToUpdate.avatarUrl = body.avatarUrl;
      }
    }

    const docFields = [
      ["marksheet10Url", "10th Marksheet"],
      ["marksheet11Url", "11th Marksheet"],
      ["marksheet12Url", "12th Marksheet"],
      ["tcUrl", "Transfer Certificate (TC)"],
    ] as const;

    for (const [key, label] of docFields) {
      if (body[key] !== undefined) {
        const cleaned = sanitizeDocUrl(body[key]);
        if (cleaned === undefined) {
          return NextResponse.json(
            { error: `${label} must be an image or PDF file.` },
            { status: 400 }
          );
        }
        if (cleaned && cleaned.length > 2500000) {
          return NextResponse.json(
            { error: `${label} file must be under 2 MB.` },
            { status: 400 }
          );
        }
        dataToUpdate[key] = cleaned;
      }
    }

    if (session.role !== "STUDENT") {
      if (typeof body.phone === "string") {
        dataToUpdate.phone = body.phone.trim() || null;
      }
      if (typeof body.address === "string") {
        dataToUpdate.address = body.address.trim() || null;
      }
      if (typeof body.dateOfBirth === "string") {
        dataToUpdate.dateOfBirth = body.dateOfBirth.trim() || null;
      }
    }

    const updated = await prisma.user.update({
      where: { id: session.userId },
      data: dataToUpdate,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        semester: true,
        isHostel: true,
        usesCollegeBus: true,
        hasArrears: true,
        arrearsNote: true,
        codeId: true,
        phone: true,
        address: true,
        dateOfBirth: true,
        guardianName: true,
        avatarUrl: true,
        marksheet10Url: true,
        marksheet11Url: true,
        marksheet12Url: true,
        tcUrl: true,
      },
    });

    return NextResponse.json({ profile: updated });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
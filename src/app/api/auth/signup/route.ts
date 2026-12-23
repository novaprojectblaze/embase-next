import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { normalizeEmail, normalizePhoneIN } from "@/lib/otp";

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
    const phone = normalizePhoneIN(typeof body.phone === "string" ? body.phone : "");
    const password = typeof body.password === "string" ? body.password : "";
    const role = body.role === "FACULTY" ? "FACULTY" : "STUDENT";

    if (!email.endsWith("@gmail.com")) {
      return NextResponse.json({ error: "A verified @gmail.com address is required." }, { status: 400 });
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json({ error: "A verified 10-digit Indian phone number is required." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }

    const cutoff = new Date(Date.now() - 15 * 60 * 1000);
    const [emailOtp, phoneOtp] = await Promise.all([
      prisma.otpVerification.findFirst({
        where: { target: email, channel: "EMAIL", verifiedAt: { gte: cutoff }, consumedAt: null },
        orderBy: { verifiedAt: "desc" },
      }),
      prisma.otpVerification.findFirst({
        where: { target: phone, channel: "PHONE", verifiedAt: { gte: cutoff }, consumedAt: null },
        orderBy: { verifiedAt: "desc" },
      }),
    ]);

    if (!emailOtp || !phoneOtp) {
      return NextResponse.json(
        { error: "Both Gmail OTP and Phone OTP must be verified before creating an account." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) {
      return NextResponse.json({ error: "Account already exists." }, { status: 409 });
    }

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: name || email.split("@")[0],
          email,
          passwordHash: hashPassword(password),
          role,
        },
        select: { id: true, name: true, email: true, role: true },
      });

      await tx.otpVerification.updateMany({
        where: { id: { in: [emailOtp.id, phoneOtp.id] } },
        data: { consumedAt: new Date() },
      });

      return created;
    });

    return NextResponse.json({ created: true, user }, { status: 201 });
  } catch (err) {
    console.error("POST /api/auth/signup error:", err);
    return NextResponse.json({ error: "Failed to create account." }, { status: 500 });
  }
}

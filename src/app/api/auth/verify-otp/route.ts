import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hashOtp,
  normalizeTarget,
  timingSafeEqualHex,
  type OtpChannel,
} from "@/lib/otp";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const channel = body.channel as OtpChannel;
    const rawValue = typeof body.value === "string" ? body.value : "";
    const code = typeof body.code === "string" ? body.code.trim() : "";

    if (channel !== "EMAIL" && channel !== "PHONE") {
      return NextResponse.json({ error: "channel must be EMAIL or PHONE" }, { status: 400 });
    }
    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: "OTP must be a 6-digit code." }, { status: 400 });
    }

    const target = normalizeTarget(channel, rawValue);
    const record = await prisma.otpVerification.findFirst({
      where: { target, channel, consumedAt: null },
      orderBy: { createdAt: "desc" },
    });

    if (!record) {
      return NextResponse.json({ error: "No active OTP found. Request a new code." }, { status: 404 });
    }
    if (record.expiresAt.getTime() < Date.now()) {
      return NextResponse.json({ error: "OTP has expired. Request a new code." }, { status: 400 });
    }
    if (record.attempts >= 5) {
      return NextResponse.json({ error: "Too many incorrect attempts. Request a new OTP." }, { status: 429 });
    }

    const expectedHash = hashOtp(code, target, channel);
    if (!timingSafeEqualHex(record.codeHash, expectedHash)) {
      await prisma.otpVerification.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      return NextResponse.json({ error: "Invalid OTP code." }, { status: 400 });
    }

    await prisma.otpVerification.update({
      where: { id: record.id },
      data: { verifiedAt: new Date() },
    });

    return NextResponse.json({ verified: true, channel });
  } catch (err) {
    console.error("POST /api/auth/verify-otp error:", err);
    return NextResponse.json({ error: "Failed to verify OTP." }, { status: 500 });
  }
}

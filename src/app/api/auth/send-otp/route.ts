import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  generateOtpCode,
  hashOtp,
  normalizeTarget,
  sendEmailOtp,
  sendPhoneOtpFast2Sms,
  type OtpChannel,
} from "@/lib/otp";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const channel = body.channel as OtpChannel;
    const rawValue = typeof body.value === "string" ? body.value : "";

    if (channel !== "EMAIL" && channel !== "PHONE") {
      return NextResponse.json({ error: "channel must be EMAIL or PHONE" }, { status: 400 });
    }

    const target = normalizeTarget(channel, rawValue);

    if (channel === "EMAIL") {
      if (!target.endsWith("@gmail.com")) {
        return NextResponse.json({ error: "Please enter a valid @gmail.com address." }, { status: 400 });
      }
      const existing = await prisma.user.findUnique({ where: { email: target }, select: { id: true } });
      if (existing) {
        return NextResponse.json({ error: "An account with this Gmail already exists." }, { status: 409 });
      }
    } else {
      if (!/^[6-9]\d{9}$/.test(target)) {
        return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });
      }
    }

    const code = generateOtpCode();
    const codeHash = hashOtp(code, target, channel);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.otpVerification.deleteMany({
      where: { target, channel, verifiedAt: null },
    });

    let providerRef: string | undefined;
    if (channel === "EMAIL") {
      await sendEmailOtp(target, code);
    } else {
      const sent = await sendPhoneOtpFast2Sms(target, code);
      providerRef = sent.providerRef;
    }

    await prisma.otpVerification.create({
      data: {
        target,
        channel,
        codeHash,
        expiresAt,
        providerRef,
      },
    });

    return NextResponse.json({ sent: true, channel, expiresInSeconds: 600 });
  } catch (err: unknown) {
    console.error("POST /api/auth/send-otp error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send OTP." },
      { status: 500 }
    );
  }
}

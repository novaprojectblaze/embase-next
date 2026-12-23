import crypto from "crypto";
import nodemailer from "nodemailer";

export type OtpChannel = "EMAIL" | "PHONE";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizePhoneIN(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function normalizeTarget(channel: OtpChannel, value: string): string {
  return channel === "EMAIL" ? normalizeEmail(value) : normalizePhoneIN(value);
}

export function generateOtpCode(): string {
  return crypto.randomInt(100000, 999999).toString();
}

export function hashOtp(code: string, target: string, channel: OtpChannel): string {
  const pepper = process.env.OTP_PEPPER || process.env.JWT_SECRET || "dev-only-pepper";
  return crypto
    .createHmac("sha256", pepper)
    .update(`${channel}:${target}:${code}`)
    .digest("hex");
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function sendEmailOtp(toEmail: string, code: string): Promise<void> {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    throw new Error("Gmail SMTP is not configured (GMAIL_USER / GMAIL_APP_PASSWORD missing).");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"EduTrack" <${user}>`,
    to: toEmail,
    subject: "EduTrack Account Verification OTP",
    text: `Your EduTrack verification code is ${code}. It expires in 10 minutes.`,
    html: `<p>Your <strong>EduTrack</strong> verification code is <strong>${code}</strong>.</p><p>It expires in 10 minutes.</p>`,
  });
}

export async function sendPhoneOtpFast2Sms(
  phone10: string,
  code: string
): Promise<{ providerRef?: string }> {
  const apiKey = process.env.FAST2SMS_API_KEY;
  if (!apiKey) {
    throw new Error("FAST2SMS_API_KEY is missing.");
  }

  const otpId = process.env.FAST2SMS_OTP_ID;
  const useQuickSms = process.env.FAST2SMS_USE_QUICK_SMS === "true";

  if (otpId) {
    const res = await fetch("https://www.fast2sms.com/dev/otp/send", {
      method: "POST",
      headers: {
        authorization: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        mobile: phone10,
        otp_id: otpId,
        otp_expiry: 10,
        otp_length: 6,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.return === false) {
      throw new Error(data.message || "Fast2SMS Smart OTP send failed.");
    }
    return { providerRef: data.request_id };
  }

  if (!useQuickSms) {
    throw new Error("Configure FAST2SMS_OTP_ID or set FAST2SMS_USE_QUICK_SMS=true.");
  }

  const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
    method: "POST",
    headers: {
      authorization: apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      route: "q",
      message: `Your EduTrack OTP is ${code}. Valid for 10 minutes.`,
      language: "english",
      flash: 0,
      numbers: phone10,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.return === false) {
    throw new Error(data.message || "Fast2SMS Quick SMS send failed.");
  }
  return { providerRef: data.request_id };
}

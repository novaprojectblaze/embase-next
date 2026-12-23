"use client";

import React, { useState } from "react";

type Channel = "EMAIL" | "PHONE";

export default function SignupOtpForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"STUDENT" | "FACULTY">("STUDENT");
  const [password, setPassword] = useState("");

  const [emailOtp, setEmailOtp] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");

  const [emailSent, setEmailSent] = useState(false);
  const [phoneSent, setPhoneSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function sendOtp(channel: Channel) {
    setError(null);
    setMessage(null);
    const value = channel === "EMAIL" ? email : phone;
    setBusyAction(`send-${channel}`);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      if (channel === "EMAIL") {
        setEmailSent(true);
        setEmailVerified(false);
        setMessage("Gmail OTP sent. Check your inbox or spam folder.");
      } else {
        setPhoneSent(true);
        setPhoneVerified(false);
        setMessage("Fast2SMS OTP sent to your phone.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setBusyAction(null);
    }
  }

  async function verifyOtp(channel: Channel) {
    setError(null);
    setMessage(null);
    const value = channel === "EMAIL" ? email : phone;
    const code = channel === "EMAIL" ? emailOtp : phoneOtp;
    setBusyAction(`verify-${channel}`);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, value, code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "OTP verification failed");
      if (channel === "EMAIL") {
        setEmailVerified(true);
        setMessage("Gmail verified.");
      } else {
        setPhoneVerified(true);
        setMessage("Phone number verified.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "OTP verification failed");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!emailVerified || !phoneVerified) {
      setError("Verify both Gmail OTP and Phone OTP before creating an account.");
      return;
    }
    setBusyAction("signup");
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, role, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Account creation failed");
      setMessage("Account created with verified Gmail and phone. You can sign in now.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Account creation failed");
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <form
      onSubmit={handleSignup}
      className="mx-auto max-w-md space-y-4 rounded-2xl border border-slate-200/80 dark:border-slate-500/30 bg-white/90 dark:bg-[#272d3a]/95 p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
        Create EduTrack Account
      </h2>

      <input
        type="text"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Full name"
        className="w-full rounded-lg border border-slate-300 dark:border-slate-500/40 bg-white dark:bg-[#1f2430] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
      />

      <div className="space-y-2">
        <div className="flex gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) =>

 {
              setEmail(e.target.value);
              setEmailVerified(false);
            }}
            placeholder="you@gmail.com"
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-500/40 bg-white dark:bg-[#1f2430] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
{/* INLINE_EMAIL_OTP_BAR */}
<div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50/70 p-2 text-xs text-slate-900">
  <button
    type="button"
    onClick={async () => {
      const el = document.querySelector('input[type="email"]');
      const value = el && "value" in el ? el.value : "";
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: "EMAIL", value }),
      });
      const data = await res.json().catch(() => ({}));
      alert(res.ok ? "Gmail OTP sent." : (data.error || "Failed to send Gmail OTP"));
    }}
    className="rounded bg-indigo-600 px-2.5 py-1 font-semibold text-white hover:bg-indigo-700"
  >
    Send Email OTP
  </button>
  <input
    id="edutrack-inline-email-otp"
    type="text"
    maxLength={6}
    placeholder="Email OTP"
    className="w-24 rounded border border-slate-300 bg-white px-2 py-1 text-slate-900"
  />
  <button
    type="button"
    onClick={async () => {
      const el = document.querySelector('input[type="email"]');
      const value = el && "value" in el ? el.value : "";
      const codeEl = document.getElementById("edutrack-inline-email-otp");
      const code = codeEl && "value" in codeEl ? codeEl.value : "";
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: "EMAIL", value, code }),
      });
      const data = await res.json().catch(() => ({}));
      alert(res.ok ? "Gmail OTP verified." : (data.error || "Email OTP verification failed"));
    }}
    className="rounded bg-emerald-600 px-2.5 py-1 font-semibold text-white hover:bg-emerald-700"
  >
    Verify Email
  </button>
</div>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => sendOtp("EMAIL")}
            className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {emailSent ? "Resend" : "Send OTP"}
          </button>
        </div>
        {emailSent && !emailVerified && (
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              value={emailOtp}
              onChange={(e) => setEmailOtp(e.target.value)}
              placeholder="6-digit Gmail OTP"
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-500/40 bg-white dark:bg-[#1f2430] px-3 py-2 text-sm"
            />
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => verifyOtp("EMAIL")}
              className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              Verify
            </button>
          </div>
        )}
        {emailVerified && (
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Gmail OTP verified
          </p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex gap-2">
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) =>

 {
              setPhone(e.target.value);
              setPhoneVerified(false);
            }}
            placeholder="10-digit Indian mobile"
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-500/40 bg-white dark:bg-[#1f2430] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
{/* INLINE_PHONE_OTP_BAR */}
<div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50/70 p-2 text-xs text-slate-900">
  <button
    type="button"
    onClick={async () => {
      const el = document.querySelector('input[type="tel"]');
      const value = el && "value" in el ? el.value : "";
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: "PHONE", value }),
      });
      const data = await res.json().catch(() => ({}));
      alert(res.ok ? "Phone OTP sent." : (data.error || "Failed to send Phone OTP"));
    }}
    className="rounded bg-indigo-600 px-2.5 py-1 font-semibold text-white hover:bg-indigo-700"
  >
    Send Phone OTP
  </button>
  <input
    id="edutrack-inline-phone-otp"
    type="text"
    maxLength={6}
    placeholder="Phone OTP"
    className="w-24 rounded border border-slate-300 bg-white px-2 py-1 text-slate-900"
  />
  <button
    type="button"
    onClick={async () => {
      const el = document.querySelector('input[type="tel"]');
      const value = el && "value" in el ? el.value : "";
      const codeEl = document.getElementById("edutrack-inline-phone-otp");
      const code = codeEl && "value" in codeEl ? codeEl.value : "";
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: "PHONE", value, code }),
      });
      const data = await res.json().catch(() => ({}));
      alert(res.ok ? "Phone OTP verified." : (data.error || "Phone OTP verification failed"));
    }}
    className="rounded bg-emerald-600 px-2.5 py-1 font-semibold text-white hover:bg-emerald-700"
  >
    Verify Phone
  </button>
</div>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => sendOtp("PHONE")}
            className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {phoneSent ? "Resend" : "Send OTP"}
          </button>
        </div>
        {phoneSent && !phoneVerified && (
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              value={phoneOtp}
              onChange={(e) => setPhoneOtp(e.target.value)}
              placeholder="6-digit Phone OTP"
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-500/40 bg-white dark:bg-[#1f2430] px-3 py-2 text-sm"
            />
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => verifyOtp("PHONE")}
              className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              Verify
            </button>
          </div>
        )}
        {phoneVerified && (
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Phone OTP verified
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as "STUDENT" | "FACULTY")}
          className="rounded-lg border border-slate-300 dark:border-slate-500/40 bg-white dark:bg-[#1f2430] px-3 py-2 text-sm"
        >
          <option value="STUDENT">Student</option>
          <option value="FACULTY">Faculty</option>
        </select>
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min 6)"
          className="rounded-lg border border-slate-300 dark:border-slate-500/40 bg-white dark:bg-[#1f2430] px-3 py-2 text-sm"
        />
      </div>

      {error && (
        <p className="rounded-lg bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs text-rose-700 dark:text-rose-200">
          {error}
        </p>
      )}
      {message && (
        <p className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-200">
          {message}
        </p>
      )}

      
{/* DUAL_OTP_VERIFY_CONTROLS */}
<div className="my-3 space-y-2.5 rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs text-slate-900">
  <div className="flex flex-wrap items-center gap-2">
    <span className="min-w-[84px] font-semibold">Gmail OTP</span>
    <button
      type="button"
      onClick={async () => {
        const email = (document.querySelector('input[type="email"]') as HTMLInputElement | null)?.value || "";
        const res = await fetch("/api/auth/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channel: "EMAIL", value: email }),
        });
        const data = await res.json().catch(() => ({}));
        alert(res.ok ? "Gmail OTP sent." : (data.error || "Failed to send Gmail OTP"));
      }}
      className="rounded bg-indigo-600 px-2.5 py-1 font-semibold text-white"
    >
      Send Email OTP
    </button>
    <input
      id="edutrack-email-otp"
      type="text"
      maxLength={6}
      placeholder="6-digit code"
      className="w-28 rounded border border-slate-300 bg-white px-2 py-1 text-slate-900"
    />
    <button
      type="button"
      onClick={async () => {
        const email = (document.querySelector('input[type="email"]') as HTMLInputElement | null)?.value || "";
        const code = (document.getElementById("edutrack-email-otp") as HTMLInputElement | null)?.value || "";
        const res = await fetch("/api/auth/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channel: "EMAIL", value: email, code }),
        });
        const data = await res.json().catch(() => ({}));
        alert(res.ok ? "Gmail verified." : (data.error || "Email OTP verification failed"));
      }}
      className="rounded bg-emerald-600 px-2.5 py-1 font-semibold text-white"
    >
      Verify Email
    </button>
  </div>

  <div className="flex flex-wrap items-center gap-2">
    <span className="min-w-[84px] font-semibold">Phone OTP</span>
    <button
      type="button"
      onClick={async () => {
        const phone = (document.querySelector('input[type="tel"]') as HTMLInputElement | null)?.value || "";
        const res = await fetch("/api/auth/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channel: "PHONE", value: phone }),
        });
        const data = await res.json().catch(() => ({}));
        alert(res.ok ? "Phone OTP sent." : (data.error || "Failed to send Phone OTP"));
      }}
      className="rounded bg-indigo-600 px-2.5 py-1 font-semibold text-white"
    >
      Send Phone OTP
    </button>
    <input
      id="edutrack-phone-otp"
      type="text"
      maxLength={6}
      placeholder="6-digit code"
      className="w-28 rounded border border-slate-300 bg-white px-2 py-1 text-slate-900"
    />
    <button
      type="button"
      onClick={async () => {
        const phone = (document.querySelector('input[type="tel"]') as HTMLInputElement | null)?.value || "";
        const code = (document.getElementById("edutrack-phone-otp") as HTMLInputElement | null)?.value || "";
        const res = await fetch("/api/auth/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channel: "PHONE", value: phone, code }),
        });
        const data = await res.json().catch(() => ({}));
        alert(res.ok ? "Phone verified." : (data.error || "Phone OTP verification failed"));
      }}
      className="rounded bg-emerald-600 px-2.5 py-1 font-semibold text-white"
    >
      Verify Phone
    </button>
  </div>
</div>

<button
        type="submit"
        disabled={!emailVerified || !phoneVerified || busyAction !== null}
        className="w-full rounded-lg bg-slate-900 dark:bg-indigo-600 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
      >
        {busyAction === "signup" ? "Creating account..." : "Create Account"}
      </button>
    </form>
  );
}

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  UserPlus,
  LogIn,
  KeyRound,
} from "lucide-react";

type Mode = "login" | "signup";
type SignupRole = "STUDENT" | "FACULTY";

const DEPARTMENTS = [
  "AI&DS",
  "ECE",
  "EEE",
  "CSE",
  "IT",
  "FT",
  "CIVIL",
  "MECHANICAL",
  "MBA",
] as const;

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;


const CAMPUS_STOCK_IMAGES = [
  "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1800&q=80",
];

export default function LoginPage() {

  const [__emailOtp, set__EmailOtp] = useState("");
  const [__phoneOtp, set__PhoneOtp] = useState("");
  const [__emailOtpSent, set__EmailOtpSent] = useState(false);
  const [__phoneOtpSent, set__PhoneOtpSent] = useState(false);
  const [__emailVerified, set__EmailVerified] = useState(false);
  const [__phoneVerified, set__PhoneVerified] = useState(false);
  const [__otpMsg, set__OtpMsg] = useState<string | null>(null);
  const [__otpBusy, set__OtpBusy] = useState(false);

  async function __sendOtp(channel: "EMAIL" | "PHONE", value: string) {
    set__OtpBusy(true);
    set__OtpMsg(null);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      if (channel === "EMAIL") set__EmailOtpSent(true);
      else set__PhoneOtpSent(true);
      set__OtpMsg(channel === "EMAIL" ? "Gmail OTP sent." : "Fast2SMS OTP sent.");
    } catch (e: unknown) {
      set__OtpMsg(e instanceof Error ? e.message : "OTP send error");
    } finally {
      set__OtpBusy(false);
    }
  }

  async function __verifyOtp(channel: "EMAIL" | "PHONE", value: string, code: string) {
    set__OtpBusy(true);
    set__OtpMsg(null);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, value, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "OTP verification failed");
      if (channel === "EMAIL") set__EmailVerified(true);
      else set__PhoneVerified(true);
      set__OtpMsg(channel === "EMAIL" ? "Gmail verified." : "Phone verified.");
    } catch (e: unknown) {
      set__OtpMsg(e instanceof Error ? e.message : "OTP verify error");
    } finally {
      set__OtpBusy(false);
    }
  }
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Sign-up state
  const [signupRole, setSignupRole] = useState<SignupRole>("STUDENT");
  const [passcode, setPasscode] = useState("");
  const [name, setName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [department, setDepartment] = useState<string>("AI&DS");
  const [semester, setSemester] = useState<number>(1);
  const [isHostel, setIsHostel] = useState<boolean>(false);
  const [usesCollegeBus, setUsesCollegeBus] = useState<boolean>(false);
  const [stockIdx, setStockIdx] = useState<number>(0);
  const [isGovernmentQuota, setIsGovernmentQuota] = useState<boolean>(true);
  const [isFirstGraduate, setIsFirstGraduate] = useState<boolean>(false);
  const [codeId, setCodeId] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [guardianName, setGuardianName] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const estimatedTwoSemFee =
    100000 + (isHostel ? 75000 : usesCollegeBus ? 7000 : 0);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (signupRole === "FACULTY" && passcode.trim() !== "122333") {
      setError("Invalid faculty passcode. Enter a valid passcode to create a faculty account.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: signupRole,
          passcode: signupRole === "FACULTY" ? passcode.trim() : undefined,
          name,
          email: signupEmail,
          password: signupPassword,
          department,
          semester: signupRole === "STUDENT" ? semester : undefined,
          isHostel: signupRole === "STUDENT" ? isHostel : false,
          usesCollegeBus:
            signupRole === "STUDENT" && !isHostel ? usesCollegeBus : false,
          codeId,
          phone,
          address,
          dateOfBirth,
          guardianName: signupRole === "STUDENT" ? guardianName : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Account creation failed.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while creating account.");
      setLoading(false);
    }
  }

  const baseAcademicFee = isGovernmentQuota ? 100000 : 135000;
  const firstGradDiscount = isFirstGraduate ? 25000 : 0;
  const netAcademicFee = Math.max(0, baseAcademicFee - firstGradDiscount);
  const totalTwoSemFee = netAcademicFee + (isHostel ? 75000 : usesCollegeBus ? 7000 : 0);
  return (
    <div className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-4 sm:p-6 bg-slate-950">
      {/* Blended Full-Screen Background Image */}
      <img
        src={CAMPUS_STOCK_IMAGES[stockIdx]}
        alt="Campus background"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover object-center opacity-55 transition-all duration-700 scale-105"
      />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-br from-slate-950/80 via-indigo-950/60 to-slate-900/80 backdrop-blur-[2px]" />

      {/* Centered Sign-In / Registration Card */}
      <div className="relative z-10 w-full max-w-5xl mx-auto">
        <div className="rounded-3xl bg-white/95 backdrop-blur-xl shadow-2xl border border-white/40 overflow-hidden">
          <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50 text-slate-900">
      <div className="hidden lg:flex flex-col justify-between bg-slate-950 text-white p-12">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold">EduTrack Suite</span>
        </div>

        <div className="space-y-4 max-w-md">
          <h1 className="text-4xl font-semibold leading-tight">
            Academic records, date-wise attendance, and exam schedules.
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Sign in with your account or create a new Student or Faculty account.
          </p>
        </div>

        <p className="text-xs text-slate-500">Role-Scoped Personal Details &amp; ERP</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-8 shadow-sm my-4">
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                mode === "login"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </button>
            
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
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                mode === "signup"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Create Account
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700"
            >
              {error}
            </div>
          )}

          {mode === "login" ? (
            <>
              <h2 className="text-2xl font-semibold text-slate-900">Sign in</h2>
              <p className="text-sm text-slate-500 mt-1 mb-5">
                Enter your email and password to continue.
              </p>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) =>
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
 setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="text-slate-400 absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                
      <div className="my-3 space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 text-xs text-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">Gmail OTP</span>
          <button
            type="button"
            disabled={__otpBusy}
            onClick={() => {
              const el = document.querySelector('input[type="email"]') as HTMLInputElement | null;
              __sendOtp("EMAIL", el?.value || "");
            }}
            className="rounded bg-indigo-600 px-2.5 py-1 font-semibold text-white disabled:opacity-50"
          >
            {__emailOtpSent ? "Resend Email OTP" : "Send Email OTP"}
          </button>
          <input
            type="text"
            maxLength={6}
            value={__emailOtp}
            onChange={(e) => set__EmailOtp(e.target.value)}
            placeholder="Email OTP"
            className="w-24 rounded border border-slate-300 bg-white px-2 py-1"
          />
          <button
            type="button"
            disabled={__otpBusy}
            onClick={() => {
              const el = document.querySelector('input[type="email"]') as HTMLInputElement | null;
              __verifyOtp("EMAIL", el?.value || "", __emailOtp);
            }}
            className="rounded bg-emerald-600 px-2.5 py-1 font-semibold text-white disabled:opacity-50"
          >
            {__emailVerified ? "Email Verified" : "Verify Email OTP"}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">Phone OTP</span>
          <button
            type="button"
            disabled={__otpBusy}
            onClick={() => {
              const el = document.querySelector('input[type="tel"]') as HTMLInputElement | null;
              __sendOtp("PHONE", el?.value || "");
            }}
            className="rounded bg-indigo-600 px-2.5 py-1 font-semibold text-white disabled:opacity-50"
          >
            {__phoneOtpSent ? "Resend Phone OTP" : "Send Phone OTP"}
          </button>
          <input
            type="text"
            maxLength={6}
            value={__phoneOtp}
            onChange={(e) => set__PhoneOtp(e.target.value)}
            placeholder="Phone OTP"
            className="w-24 rounded border border-slate-300 bg-white px-2 py-1"
          />
          <button
            type="button"
            disabled={__otpBusy}
            onClick={() => {
              const el = document.querySelector('input[type="tel"]') as HTMLInputElement | null;
              __verifyOtp("PHONE", el?.value || "", __phoneOtp);
            }}
            className="rounded bg-emerald-600 px-2.5 py-1 font-semibold text-white disabled:opacity-50"
          >
            {__phoneVerified ? "Phone Verified" : "Verify Phone OTP"}
          </button>
        </div>
        {__otpMsg && <p className="font-medium text-slate-700">{__otpMsg}</p>}
      </div>
<button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2.5 cursor-pointer"
                >
                  {loading ? "Signing in..." : "Continue to Dashboard"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold text-slate-900">Create Student or Faculty Account</h2>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Enter your details below to register.
              </p>

              <form onSubmit={handleSignup} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Account Role</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSignupRole("STUDENT")}
                      className={`py-2 px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                        signupRole === "STUDENT"
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 text-slate-700"
                      }`}
                    >
                      Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setSignupRole("FACULTY")}
                      className={`py-2 px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                        signupRole === "FACULTY"
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 text-slate-700"
                      }`}
                    >
                      Faculty (Passcode Required)
                    </button>
                  </div>
                </div>

                {signupRole === "FACULTY" && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Faculty Passcode
                    </label>
                    <div className="relative">
                      <KeyRound className="h-4 w-4 text-amber-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        placeholder="Enter faculty passcode"
                        className="w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border border-amber-300 bg-amber-50/40"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {signupRole === "STUDENT" ? "Roll / Register No." : "Faculty ID"}
                    </label>
                    <input
                      type="text"
                      value={codeId}
                      onChange={(e) => setCodeId(e.target.value)}
                      placeholder={signupRole === "STUDENT" ? "Register number" : "Faculty ID"}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="Email address"
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="signup-department" className="block text-xs font-medium text-slate-700 mb-1">
                      Department
                    </label>
                    <select
                      id="signup-department"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  {signupRole === "STUDENT" ? (
                    <div>
                      <label htmlFor="signup-semester" className="block text-xs font-medium text-slate-700 mb-1">Year (1st to 4th)</label>
                      <select
                        id="signup-semester"
                        value={semester}
                        onChange={(e) => setSemester(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white"
                      >
                        <option value={1}>1st Year</option>
                        <option value={3}>2nd Year</option>
                        <option value={5}>3rd Year</option>
                        <option value={7}>4th Year</option>
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Phone number"
                        className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                      />
                    </div>
                  )}
                </div>

                {/* Hostel & College Bus selection for Student */}
                {signupRole === "STUDENT" && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                    <div>
                      {/* Government Quota */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    Are you a Government-Quota student?
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsGovernmentQuota(true)}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                        isGovernmentQuota
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      Yes, Government Quota
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsGovernmentQuota(false)}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                        !isGovernmentQuota
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      No, Non-Government Quota
                    </button>
                  </div>
                </div>

                {/* First Graduate */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    Are you a First Graduate?
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsFirstGraduate(true)}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                        isFirstGraduate
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFirstGraduate(false)}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                        !isFirstGraduate
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>

                <label className="block text-xs font-medium text-slate-700 mt-3 mb-1.5">
                    Are you a Hostel student?
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsHostel(true);
                            setUsesCollegeBus(false);
                          }}
                          className={`py-1.5 px-3 rounded-lg border text-xs font-medium cursor-pointer ${
                            isHostel
                              ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                              : "border-slate-200 bg-white text-slate-700"
                          }`}
                        >
                          Yes, Hostel
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsHostel(false)}
                          className={`py-1.5 px-3 rounded-lg border text-xs font-medium cursor-pointer ${
                            !isHostel
                              ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                              : "border-slate-200 bg-white text-slate-700"
                          }`}
                        >
                          No, Day Scholar
                        </button>
                      </div>
                    </div>

                    {!isHostel && (
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1.5">
                          Do you use the College Bus?
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setUsesCollegeBus(true)}
                            className={`py-1.5 px-3 rounded-lg border text-xs font-medium cursor-pointer ${
                              usesCollegeBus
                                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                                : "border-slate-200 bg-white text-slate-700"
                            }`}
                          >
                            Yes, College Bus
                          </button>
                          <button
                            type="button"
                            onClick={() => setUsesCollegeBus(false)}
                            className={`py-1.5 px-3 rounded-lg border text-xs font-medium cursor-pointer ${
                              !usesCollegeBus
                                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                                : "border-slate-200 bg-white text-slate-700"
                            }`}
                          >
                            No Bus
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="text-[11px] text-slate-600 pt-0.5">
                      2-semester fees are calculated automatically after registration based on quota, first-graduate status, and accommodation/transport.
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {signupRole === "STUDENT" && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Phone number"
                        className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Date of Birth</label>
                    <input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    />
                  </div>
                  {signupRole === "STUDENT" && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Parent / Guardian Name
                      </label>
                      <input
                        type="text"
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        placeholder="Guardian full name"
                        className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Residential Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, city, pin code"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2.5 cursor-pointer"
                >
                  {loading ? "Creating account..." : `Create ${signupRole === "FACULTY" ? "Faculty" : "Student"} Account`}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
        </div>

        {/* Subtle Background Image Switcher Dots */}
        <div className="flex items-center justify-center gap-2 mt-4">
          {CAMPUS_STOCK_IMAGES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStockIdx(idx)}
              aria-label={`Switch background ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === stockIdx ? "w-8 bg-white" : "w-2.5 bg-white/40 hover:bg-white/75"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
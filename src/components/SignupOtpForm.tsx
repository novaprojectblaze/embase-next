"use client";

import React, { useState } from "react";

type Channel = "EMAIL" | "PHONE";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"STUDENT" | "FACULTY">("STUDENT");
  const [password, setPassword] = useState("");


  const [emailSent, setEmailSent] = useState(false);
  const [phoneSent, setPhoneSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

    setError(null);
    setMessage(null);
    const value = channel === "EMAIL" ? email : phone;
    setBusyAction(`send-${channel}`);
    try {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, value }),
      });
      const data = await res.json();
      if (channel === "EMAIL") {
        setEmailSent(true);
        setEmailVerified(false);
      } else {
        setPhoneSent(true);
        setPhoneVerified(false);
      }
    } catch (err: unknown) {
    } finally {
      setBusyAction(null);
    }
  }

    setError(null);
    setMessage(null);
    const value = channel === "EMAIL" ? email : phone;
    setBusyAction(`verify-${channel}`);
    try {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, value, code }),
      });
      const data = await res.json();
      if (channel === "EMAIL") {
        setEmailVerified(true);
        setMessage("Gmail verified.");
      } else {
        setPhoneVerified(true);
        setMessage("Phone number verified.");
      }
    } catch (err: unknown) {
    } finally {
      setBusyAction(null);
    }
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!emailVerified || !phoneVerified) {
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


          <button
            type="button"
            disabled={busyAction !== null}
            className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
          </button>
        </div>
        {emailSent && !emailVerified && (
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-500/40 bg-white dark:bg-[#1f2430] px-3 py-2 text-sm"
            />
            <button
              type="button"
              disabled={busyAction !== null}
              className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              Verify
            </button>
          </div>
        )}
        {emailVerified && (
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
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


          <button
            type="button"
            disabled={busyAction !== null}
            className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
          </button>
        </div>
        {phoneSent && !phoneVerified && (
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-500/40 bg-white dark:bg-[#1f2430] px-3 py-2 text-sm"
            />
            <button
              type="button"
              disabled={busyAction !== null}
              className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              Verify
            </button>
          </div>
        )}
        {phoneVerified && (
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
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

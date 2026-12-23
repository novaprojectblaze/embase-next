"use client";

import React, { useEffect, useMemo, useState } from "react";

type AccountRow = {
  id: string;
  name?: string | null;
  email: string;
  role: "STUDENT" | "FACULTY" | "ADMIN" | string;
};

export default function AdminAccountsManager() {
  const [users, setUsers] = useState<AccountRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "STUDENT" | "FACULTY" | "ADMIN">("ALL");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function loadUsers() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load accounts");
      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load accounts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.email.toLowerCase().includes(q) ||
        (u.name || "").toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  async function handleDelete(user: AccountRow) {
    setDeletingId(user.id);
    setError(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not delete account");
      setUsers((prev) => prev.filter((item) => item.id !== user.id));
      setConfirmId(null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not delete account");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 dark:border-slate-500/30 bg-white/85 dark:bg-[#272d3a]/90 p-5 sm:p-6 shadow-sm backdrop-blur-md">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Manage Logged-In Accounts
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Remove Student or Faculty accounts. Admin accounts are protected.
          </p>
        </div>

        <button
          type="button"
          onClick={loadUsers}
          className="self-start sm:self-auto rounded-lg border border-slate-300 dark:border-slate-500/40 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition"
        >
          Refresh
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-500/40 bg-white dark:bg-[#1f2430] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/40"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as "ALL" | "STUDENT" | "FACULTY" | "ADMIN")}
          className="rounded-lg border border-slate-300 dark:border-slate-500/40 bg-white dark:bg-[#1f2430] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 outline-none"
        >
          <option value="ALL">All Roles</option>
          <option value="STUDENT">Student</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-500/40 px-3 py-2 text-xs sm:text-sm text-rose-700 dark:text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Loading accounts...
        </p>
      ) : filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
          No matching accounts found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-600/50 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-3">Name</th>
                <th className="py-2.5 pr-3">Email</th>
                <th className="py-2.5 pr-3">Role</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-3 pr-3 font-medium text-slate-900 dark:text-slate-100">
                    {user.name || "—"}
                  </td>
                  <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">
                    {user.email}
                  </td>
                  <td className="py-3 pr-3">
                    <span className="rounded-full bg-indigo-50 dark:bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {user.role === "ADMIN" ? (
                      <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                        Protected
                      </span>
                    ) : confirmId === user.id ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={deletingId === user.id}
                          onClick={() => handleDelete(user)}
                          className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                        >
                          {deletingId === user.id ? "Deleting..." : "Confirm"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmId(null)}
                          className="rounded-md border border-slate-300 dark:border-slate-500/50 px-2 py-1 text-xs text-slate-600 dark:text-slate-300"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmId(user.id)}
                        className="rounded-md border border-rose-300 dark:border-rose-500/40 px-2.5 py-1 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

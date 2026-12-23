"use client";

import React, { useState } from "react";
import {
  AIDS_FIRST_YEAR_TIMETABLE,
  AIDS_FIRST_YEAR_TIMETABLE_META,
  isAiDsFirstYear,
} from "@/lib/first-year-timetable";
import {
  DEPARTMENTS,
  PortalRole,
  resolveTimetableVisibility,
} from "@/lib/timetable-access";

const SUBJECT_FULL_NAMES: Record<string, string> = {
  PSPP: "Problem Solving and Python Programming",
  EP: "Engineering Physics",
  EC: "Engineering Chemistry",
  MC: "Matrices and Calculus",
  HT: "Heritage of Tamil",
  "PE-I": "Professional English",
  "ENG LAB (LAB 4)": "English Language Lab (Lab 4)",
  "PSPP LAB (LAB 2)": "Python Programming Lab (Lab 2)",
  "PHY/CHE LAB": "Physics / Chemistry Lab",
  LIB: "Library",
  PED: "Physical Education",
  MENTOR: "Mentor Hour",
  "MC (TUT)": "Matrices and Calculus (Tutorial)",
  "P.T": "Placement / Training",
};

interface RoleTimetableViewProps {
  role: PortalRole;
  department?: string | null;
  semester?: number | null;
  fallbackTimetable: React.ReactNode;
}

export function RoleTimetableView({
  role,
  department,
  semester,
  fallbackTimetable,
}: RoleTimetableViewProps) {
  const [adminDept, setAdminDept] = useState<string>("");
  const visibility = resolveTimetableVisibility(role, adminDept);

  if (role === "FACULTY") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
        {visibility.reason || "Timetable view is disabled for faculty accounts."}
      </div>
    );
  }

  if (role === "ADMIN") {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <label
            htmlFor="admin-timetable-dept"
            className="block text-sm font-bold text-slate-900 mb-2"
          >
            Which department timetable do you want to see?
          </label>
          <select
            id="admin-timetable-dept"
            value={adminDept}
            onChange={(e) => setAdminDept(e.target.value)}
            className="w-full max-w-sm rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
          >
            <option value="">Select a department...</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {!visibility.canViewTimetable ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600">
            {visibility.reason}
          </div>
        ) : adminDept === "AI&DS" && (semester === 1 || semester === 2 || !semester) ? (
          <AiDsFirstYearTimetableCard />
        ) : (
          fallbackTimetable
        )}
      </div>
    );
  }

  if (isAiDsFirstYear(department, semester)) {
    return <AiDsFirstYearTimetableCard />;
  }

  return <>{fallbackTimetable}</>;
}

function AiDsFirstYearTimetableCard() {
  const periodHeaders = [
    { period: "1", time: "09.25 - 10.15" },
    { period: "2", time: "10.15 - 11.05" },
    { period: "3", time: "11.20 - 12.10" },
    { period: "4", time: "12.10 - 01.00" },
    { period: "5", time: "01.45 - 02.35" },
    { period: "6", time: "02.35 - 03.25" },
    { period: "7", time: "03.40 - 04.30" },
  ];

  return (
    <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/70 via-white to-indigo-50/40 p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            AI&amp;DS 1st Year Timetable (Mon–Sat)
          </h2>
          <p className="text-xs font-medium text-slate-600">
            Pre-session: {AIDS_FIRST_YEAR_TIMETABLE_META.preSlot.label} (
            {AIDS_FIRST_YEAR_TIMETABLE_META.preSlot.time}) · Breaks: 11.05–11.20,
            01.00–01.45 (Lunch), 03.25–03.40
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-600">
              <th className="py-2.5 px-3 font-bold">DAY</th>
              <th className="py-2.5 px-2 font-bold">09.00–09.25</th>
              {periodHeaders.map((p) => (
                <th key={p.period} className="py-2.5 px-2 font-bold">
                  <div>P{p.period}</div>
                  <div className="text-[10px] font-medium text-slate-400">{p.time}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {AIDS_FIRST_YEAR_TIMETABLE.map((row) => (
              <tr key={row.day}>
                <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                  {row.day}
                </td>
                <td className="py-2 px-2">
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-2 font-bold text-amber-900">
                    {row.morningSlot}
                  </div>
                </td>
                {row.slots.map((slot) => {
                  const isLab = slot.value.includes("LAB");
                  return (
                    <td key={slot.period} className="py-2 px-1.5">
                      <div
                        title={SUBJECT_FULL_NAMES[slot.value] || slot.value}
                        className={`rounded-xl border px-2.5 py-2 ${
                          isLab
                            ? "border-indigo-200 bg-indigo-50/90 text-indigo-950"
                            : "border-slate-200 bg-white text-slate-900"
                        }`}
                      >
                        <div className="font-extrabold">{slot.value}</div>
                        <div className="text-[10px] text-slate-500">
                          {SUBJECT_FULL_NAMES[slot.value] || slot.value}
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

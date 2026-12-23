"use client";

import React from "react";

type ModuleItem = {
  id: number;
  tag: string;
  title: string;
  description: string;
  image: string;
  accent: string;
};

const MODULES: ModuleItem[] = [
  {
    id: 1,
    tag: "Core",
    title: "Unified Academic Overview",
    description: "Real-time KPI cards for year, semester, attendance percentage, and pending fees in one frosted-glass dashboard.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80",
    accent: "from-indigo-500 to-violet-600",
  },
  {
    id: 2,
    tag: "Academics",
    title: "Courses & LMS Hub",
    description: "Department-specific subjects, credit tracking, and syllabus modules tailored for 1st to 4th year cohorts.",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
    accent: "from-sky-500 to-indigo-600",
  },
  {
    id: 3,
    tag: "Tracking",
    title: "Attendance Analytics",
    description: "Period-wise attendance logging with animated progress bars and instant percentage calculation per course.",
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=900&q=80",
    accent: "from-emerald-500 to-teal-600",
  },
  {
    id: 4,
    tag: "Schedule",
    title: "8-Period Timetable",
    description: "Structured Mon–Sat grids with lab-span indicators and automatic department-level semester switching.",
    image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=900&q=80",
    accent: "from-teal-500 to-cyan-600",
  },
  {
    id: 5,
    tag: "Planning",
    title: "Academic Calendar",
    description: "Centralized semester milestones, internal assessment dates, working days, and holiday schedules.",
    image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=900&q=80",
    accent: "from-amber-500 to-rose-500",
  },
  {
    id: 6,
    tag: "Assessments",
    title: "Exams & Grades",
    description: "Upcoming exam schedules, internal mark breakdowns, grade tracking, and arrear visibility in one place.",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80",
    accent: "from-rose-500 to-purple-600",
  },
  {
    id: 7,
    tag: "Finance",
    title: "Fees & Receipt Manager",
    description: "Two-semester fee status tracking, pending balance summaries, and instant receipt previews for students.",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
    accent: "from-amber-500 to-emerald-600",
  },
  {
    id: 8,
    tag: "Mentoring",
    title: "Class Advisors Portal",
    description: "Direct advisor mapping per department and year for student guidance, reviews, and rapid escalations.",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80",
    accent: "from-indigo-600 to-teal-600",
  },
  {
    id: 9,
    tag: "Support",
    title: "Queries & Reports",
    description: "Structured ticketing for academic queries, fee clarifications, and institutional report submissions.",
    image: "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=900&q=80",
    accent: "from-purple-600 to-blue-600",
  },
  {
    id: 10,
    tag: "Admin",
    title: "Staff & Student Directory",
    description: "Searchable role-based directory covering students, faculty members, and administrative staff records.",
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80",
    accent: "from-pink-600 to-sky-600",
  },
  {
    id: 11,
    tag: "Documents",
    title: "Marksheet & TC Vault",
    description: "Secure personal modal for uploading and viewing 10th, 11th, 12th marksheets and Transfer Certificates.",
    image: "https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&w=900&q=80",
    accent: "from-slate-600 to-indigo-600",
  },
  {
    id: 12,
    tag: "Security",
    title: "Role-Based Access",
    description: "Dedicated permissions and tailored navigation views for Student, Faculty, and Admin accounts.",
    image: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=900&q=80",
    accent: "from-blue-600 to-indigo-700",
  },
  {
    id: 13,
    tag: "Faculty",
    title: "Faculty Check-In",
    description: "Streamlined faculty check-in workflow integrated right alongside daily academic operations.",
    image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80",
    accent: "from-cyan-600 to-emerald-600",
  },
  {
    id: 14,
    tag: "Progression",
    title: "Semester Promotion",
    description: "Automated cohort promotion tools to advance students cleanly across semesters and academic years.",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=80",
    accent: "from-fuchsia-600 to-indigo-600",
  },
  {
    id: 15,
    tag: "Experience",
    title: "Responsive Dark & Light UI",
    description: "Mobile-first slide-in drawer, per-tab color accents, and a soft slate-grey Dark Mode ready for Capacitor.",
    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=80",
    accent: "from-violet-600 to-pink-600",
  },
];

export default function HomeModulesShowcase() {
  return (
    <section
      id="modules"
      className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20"
    >
      <div className="mb-10 text-center space-y-3">
        <span className="inline-flex items-center rounded-full border border-indigo-200/80 dark:border-slate-500/30 bg-indigo-50/80 dark:bg-[#2d3442]/80 px-3.5 py-1 text-xs font-semibold tracking-wide text-indigo-700 dark:text-indigo-300 uppercase">
          15 Integrated Modules
        </span>
        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Everything Inside EduTrack
        </h2>
        <p className="mx-auto max-w-2xl text-sm sm:text-base text-slate-600 dark:text-slate-300">
          From attendance and 8-period timetables to document vaults and semester promotion, explore every module built into the platform.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {MODULES.map((mod, idx) => (
          <article
            key={mod.id}
            style={{ animationDelay: `${Math.min(idx, 6) * 45}ms` }}
            className="edutrack-stagger-item edutrack-glass-sheen group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-500/30 bg-white/85 dark:bg-[#272d3a]/90 shadow-sm hover:shadow-xl transition-all duration-300"
          >
            <div className={`relative h-44 w-full overflow-hidden bg-gradient-to-br ${mod.accent}`}>
              <img
                src={mod.image}
                alt={mod.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent" />
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="rounded-full bg-white/90 dark:bg-slate-900/85 px-2.5 py-0.5 text-[11px] font-bold text-slate-800 dark:text-slate-100 shadow-sm">
                  {String(mod.id).padStart(2, "0")}
                </span>
                <span className="rounded-full bg-slate-950/55 backdrop-blur-sm px-2.5 py-0.5 text-[11px] font-medium text-white">
                  {mod.tag}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-2 p-5">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {mod.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {mod.description}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

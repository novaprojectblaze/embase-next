"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { LogoutButton } from "@/components/LogoutButton";
import { EduTrackLogo } from "@/components/EduTrackLogo";
import {
  buildDepartmentTimetable,
  resolveDepartmentCourses,
} from "@/lib/department-curriculum";
import AdminAccountsManager from "@/components/AdminAccountsManager";
import {
  AIDS_FIRST_YEAR_TIMETABLE,
  AIDS_FIRST_YEAR_TIMETABLE_META,
  isAiDsFirstYear,
} from "@/lib/first-year-timetable";
import {
  LayoutDashboard,
  BookOpen,
  CalendarCheck2,
  CreditCard,
  Users,
  CalendarClock,
  MessageSquarePlus,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Clock,
  Camera,
  Trash2,
  X,
  Upload,
  FileImage,
  UserCheck,
  ShieldAlert,
  CalendarDays,
  Table2,
  ScanLine,
  Sun,
  Moon,
} from "lucide-react";

type TabKey =
  | "overview"
  | "courses"
  | "calendar"
  | "timetable"
  | "attendance"
  | "exams"
  | "fees"
  | "advisors"
  | "queries"
  | "directory";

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

const DAYS_MON_FRI = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;
const PERIODS_1_TO_8 = [1, 2, 3, 4, 5, 6, 7, 8] as const;

const TAB_ANIMATION_CLASS: Record<TabKey, string> = {
  overview: "animate-tab-overview",
  courses: "animate-tab-slide-left",
  calendar: "animate-tab-drop",
  timetable: "animate-tab-pop",
  attendance: "animate-tab-slide-right",
  exams: "animate-tab-glide-up",
  fees: "animate-tab-overview",
  advisors: "animate-tab-slide-left",
  queries: "animate-tab-glide-up",
  directory: "animate-tab-pop",
};

const TAB_ACCENT_CLASS: Record<TabKey, string> = {
  overview: "tab-accent-overview",
  courses: "tab-accent-courses",
  calendar: "tab-accent-calendar",
  timetable: "tab-accent-timetable",
  attendance: "tab-accent-attendance",
  exams: "tab-accent-exams",
  fees: "tab-accent-fees",
  advisors: "tab-accent-advisors",
  queries: "tab-accent-queries",
  directory: "tab-accent-directory",
};

function createTabBackdropDataUri(
  gradientStart: string,
  gradientEnd: string,
  accentA: string,
  accentB: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 700"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${gradientStart}"/><stop offset="100%" stop-color="${gradientEnd}"/></linearGradient></defs><rect width="1200" height="700" fill="url(#g)"/><circle cx="240" cy="170" r="220" fill="${accentA}" fill-opacity="0.48"/><circle cx="960" cy="520" r="260" fill="${accentB}" fill-opacity="0.42"/><rect x="640" y="90" width="380" height="220" rx="36" fill="#ffffff" fill-opacity="0.28"/><rect x="140" y="420" width="420" height="170" rx="32" fill="#ffffff" fill-opacity="0.24"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const TAB_BACKDROPS: Record<TabKey, { src: string; fallback: string; alt: string }> = {
  overview: {
    src: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1600&q=75",
    fallback: createTabBackdropDataUri("#e0e7ff", "#fae8ff", "#6366f1", "#ec4899"),
    alt: "University campus architecture backdrop",
  },
  courses: {
    src: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1600&q=75",
    fallback: createTabBackdropDataUri("#dbeafe", "#e0f2fe", "#0284c7", "#6366f1"),
    alt: "Academic library shelves backdrop",
  },
  calendar: {
    src: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1600&q=75",
    fallback: createTabBackdropDataUri("#fef3c7", "#fce7f3", "#f59e0b", "#ec4899"),
    alt: "Planner and academic schedule backdrop",
  },
  timetable: {
    src: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1600&q=75",
    fallback: createTabBackdropDataUri("#d1fae5", "#e0e7ff", "#10b981", "#4f46e5"),
    alt: "Collaborative study hall backdrop",
  },
  attendance: {
    src: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1600&q=75",
    fallback: createTabBackdropDataUri("#dcfce7", "#cffafe", "#16a34a", "#06b6d4"),
    alt: "Lecture hall attendance backdrop",
  },
  exams: {
    src: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1600&q=75",
    fallback: createTabBackdropDataUri("#ffe4e6", "#e0e7ff", "#f43f5e", "#6366f1"),
    alt: "Exam preparation desk backdrop",
  },
  fees: {
    src: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1600&q=75",
    fallback: createTabBackdropDataUri("#fef9c3", "#d1fae5", "#eab308", "#10b981"),
    alt: "Financial ledger workspace backdrop",
  },
  advisors: {
    src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1600&q=75",
    fallback: createTabBackdropDataUri("#e0e7ff", "#ccfbf1", "#4f46e5", "#14b8a6"),
    alt: "Faculty mentorship discussion backdrop",
  },
  queries: {
    src: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=75",
    fallback: createTabBackdropDataUri("#f3e8ff", "#dbeafe", "#a855f7", "#3b82f6"),
    alt: "Digital campus support backdrop",
  },
  directory: {
    src: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1600&q=75",
    fallback: createTabBackdropDataUri("#fce7f3", "#e0f2fe", "#ec4899", "#0ea5e9"),
    alt: "Graduation and directory backdrop",
  },
};

function getYearFromSemester(sem: number | null | undefined): number {
  const s = Math.max(1, Math.min(8, Number(sem || 1)));
  return Math.ceil(s / 2);
}

function getWeekdayNameFromIso(isoDate: string): string {
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3) return "Monday";
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return names[dt.getUTCDay()] || "Monday";
}

function AttendanceProgressBar({
  pct,
  label,
}: {
  pct: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Number(pct || 0)));
  const barColor =
    clamped >= 85
      ? "from-emerald-500 to-teal-500"
      : clamped >= 75
      ? "from-amber-400 to-orange-500"
      : "from-rose-500 to-pink-600";

  const textColor =
    clamped >= 85
      ? "text-emerald-700"
      : clamped >= 75
      ? "text-amber-700"
      : "text-rose-700";

  return (
    <div className="space-y-1.5 min-w-[170px]">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-600 dark:text-slate-300 font-medium">{label || "Attendance"}</span>
        <span className={`font-bold ${textColor}`}>{clamped.toFixed(1)}%</span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
        <div
          style={{ width: `${clamped}%` }}
          className={`h-full rounded-full bg-gradient-to-r ${barColor} animate-attendance-bar transition-all duration-500`}
        />
      </div>
    </div>
  );
}

export interface AcademicCalendarRow {
  id: string;
  semester: number;
  title: string;
  date: string;
  dayLabel: string;
  particulars: string;
  isWorkingDay: boolean;
  workingDayNo: number | null;
  scanImageUrl: string | null;
}

export interface TimetableSlotRow {
  id: string;
  department: string;
  semester: number;
  dayOfWeek: string;
  periodNumber: number;
  slotType: string;
  courseCode: string | null;
  courseTitle: string | null;
  label: string;
}

export interface PeriodLogItem {
  id: string;
  date: string;
  periodNumber: number;
  status: string;
}

export interface UserProfileData {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string | null;
  semester: number | null;
  isHostel: boolean;
  usesCollegeBus: boolean;
  hasArrears: boolean;
  arrearsNote: string | null;
  codeId: string | null;
  phone: string | null;
  address: string | null;
  dateOfBirth: string | null;
  guardianName: string | null;
  avatarUrl: string | null;
  marksheet10Url: string | null;
  marksheet11Url: string | null;
  marksheet12Url: string | null;
  tcUrl: string | null;
}

export interface ClassAdvisorItem {
  id: string;
  department: string;
  academicYear: number;
  advisorId: string;
  advisor: {
    id: string;
    name: string;
    email: string;
    department: string | null;
    codeId: string | null;
  };
}

export interface FacultyOption {
  id: string;
  name: string;
  email: string;
  department: string | null;
  codeId: string | null;
}

export interface StudentFeeRow {
  id: string;
  userId: string;
  semesterPair: string;
  feeType: string;
  amount: number;
  feeStatus: string;
  receiptUrl: string | null;
  user: {
    id: string;
    name: string;
    email: string;
    department: string | null;
    semester: number | null;
    isHostel: boolean;
    usesCollegeBus: boolean;
  };
}

export interface AttendanceLogItem {
  id: string;
  date: string;
  status: string;
}

export interface FacultyCheckInItem {
  id: string;
  date: string;
}

export interface FacultyAttendanceSummary {
  id: string;
  name: string;
  email: string;
  department: string | null;
  checkInCount: number;
  attendancePct: number;
}

export interface EnrollmentRow {
  id: string;
  attendancePct: number;
  feeStatus: string;
  receiptUrl: string | null;
  grade: string;
  canMarkAttendance?: boolean;
  periodLogs?: PeriodLogItem[];
  course: {
    id: string;
    code: string;
    title: string;
    credits: number;
    term: string;
    department: string | null;
  };
  user: {
    id: string;
    name: string;
    email: string;
    department: string | null;
    semester: number | null;
    hasArrears: boolean;
    arrearsNote: string | null;
  };
  records: AttendanceLogItem[];
}

export interface ExamRow {
  id: string;
  title: string;
  examDate: string;
  examTime: string;
  venue: string;
  maxMarks: number;
  course: {
    id: string;
    code: string;
    title: string;
    term: string;
    department: string | null;
  };
  createdBy: {
    name: string;
    role: string;
  };
}

export interface VisibleMemberRow {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string | null;
  semester: number | null;
  hasArrears: boolean;
  arrearsNote: string | null;
  codeId: string | null;
  phone: string | null;
  address: string | null;
  dateOfBirth: string | null;
  guardianName: string | null;
  avatarUrl: string | null;
  marksheet10Url?: string | null;
  marksheet11Url?: string | null;
  marksheet12Url?: string | null;
  tcUrl?: string | null;
}

export interface CourseOption {
  id: string;
  code: string;
  title: string;
  credits: number;
  term: string;
  department: string | null;
}

export interface QueryNotificationItem {
  id: string;
  senderId: string;
  subject: string;
  message: string;
  targetScope: string;
  targetDepartment: string | null;
  recipientId: string | null;
  isRead: boolean;
  createdAt: string;
  sender: {
    id: string;
    name: string;
    role: string;
    department: string | null;
  };
  recipient: {
    id: string;
    name: string;
    role: string;
    department: string | null;
  } | null;
}

interface DashboardClientProps {
  session: {
    userId: string;
    name: string;
    email: string;
    role: "ADMIN" | "FACULTY" | "STUDENT";
    department?: string | null;
  };
  initialProfile: UserProfileData;
  initialEnrollments: EnrollmentRow[];
  initialStudentFees: StudentFeeRow[];
  initialExams: ExamRow[];
  initialCheckIns: FacultyCheckInItem[];
  myFacultyAttendancePct: number;
  allFacultyAttendance: FacultyAttendanceSummary[];
  adminPaidStudentsCount: number;
  adminUnpaidStudentsCount: number;
  initialClassAdvisors: ClassAdvisorItem[];
  facultyOptions: FacultyOption[];
  initialCalendar: AcademicCalendarRow[];
  initialTimetable: TimetableSlotRow[];
  courses: CourseOption[];
  visibleMembers: VisibleMemberRow[];
  initialQueries: QueryNotificationItem[];
}

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function AvatarBadge({
  name,
  avatarUrl,
  sizeClass = "h-9 w-9 text-xs",
}: {
  name: string;
  avatarUrl: string | null;
  sizeClass?: string;
}) {
  const initial = (name || "U").trim().charAt(0).toUpperCase();
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={`${sizeClass} rounded-full object-cover border-2 border-white shadow-sm shrink-0`}
      />
    );
  }
  return (
    <div
      className={`${sizeClass} rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white font-semibold flex items-center justify-center shrink-0 shadow-sm`}
    >
      {initial}
    </div>
  );
}

export function DashboardClient({
  session,
  initialProfile,
  initialEnrollments,
  initialStudentFees,
  initialExams,
  initialCheckIns,
  myFacultyAttendancePct,
  allFacultyAttendance,
  adminPaidStudentsCount,
  adminUnpaidStudentsCount,
  initialClassAdvisors,
  facultyOptions,
  initialCalendar,
  initialTimetable,
  courses,
  visibleMembers,
  initialQueries,
}: DashboardClientProps) {
  const router = useRouter();
  const todayDate = getTodayIsoDate();

  const [activeTab, setActiveTab] = useState<TabKey>(session.role === "ADMIN" ? "courses" : "overview");
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const navMenuRef = React.useRef<HTMLDivElement>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfileData>(initialProfile);
  const [phoneInput, setPhoneInput] = useState(initialProfile.phone || "");
  const [dobInput, setDobInput] = useState(initialProfile.dateOfBirth || "");
  const [addressInput, setAddressInput] = useState(initialProfile.address || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [rows, setRows] = useState<EnrollmentRow[]>(initialEnrollments);
  const [feeRows, setFeeRows] = useState<StudentFeeRow[]>(initialStudentFees);
  const [exams, setExams] = useState<ExamRow[]>(initialExams);
  const [checkIns, setCheckIns] = useState<FacultyCheckInItem[]>(initialCheckIns);
  const [classAdvisors, setClassAdvisors] = useState<ClassAdvisorItem[]>(initialClassAdvisors);
  const [calendarEntries, setCalendarEntries] = useState<AcademicCalendarRow[]>(initialCalendar);
  const [timetableSlots, setTimetableSlots] = useState<TimetableSlotRow[]>(initialTimetable);
  const [queries, setQueries] = useState<QueryNotificationItem[]>(initialQueries);

  const [calendarFilterSem, setCalendarFilterSem] = useState<number>(
    session.role === "STUDENT" ? profile.semester ?? 1 : 1
  );
  const [calFormSem, setCalFormSem] = useState<number>(1);
  const [calDate, setCalDate] = useState<string>(todayDate);
  const [calDayLabel, setCalDayLabel] = useState<string>("Working Day");
  const [calParticulars, setCalParticulars] = useState<string>("");
  const [calIsWorkingDay, setCalIsWorkingDay] = useState<boolean>(true);
  const [calWorkingDayNo, setCalWorkingDayNo] = useState<string>("");
  const [calScanImage, setCalScanImage] = useState<string | null>(null);
  const [savingCalendar, setSavingCalendar] = useState(false);

  const [ttDept, setTtDept] = useState<string>(profile.department || "AI&DS");
  const [ttSem, setTtSem] = useState<number>(profile.semester ?? 1);
  const [adminTimetableDept, setAdminTimetableDept] = useState<string>("");

  const [advisorDept, setAdvisorDept] = useState<string>("AI&DS");
  const [advisorYear, setAdvisorYear] = useState<number>(1);
  const deptFacultyList = useMemo(
    () => facultyOptions.filter((f) => f.department === advisorDept),
    [facultyOptions, advisorDept]
  );
  const [advisorFacultyId, setAdvisorFacultyId] = useState<string>(deptFacultyList[0]?.id || "");
  const [savingAdvisor, setSavingAdvisor] = useState(false);

  const [checkingIn, setCheckingIn] = useState(false);
  const checkedInToday = checkIns.some((c) => c.date === todayDate);

  const [attendanceDate, setAttendanceDate] = useState<string>(todayDate);
  const [selectedPeriod, setSelectedPeriod] = useState<number>(1);
  const [statusByEnrollment, setStatusByEnrollment] = useState<Record<string, string>>({});

  const [examTitle, setExamTitle] = useState("");
  const [examCourseId, setExamCourseId] = useState(courses[0]?.id || "");
  const [examDate, setExamDate] = useState(todayDate);
  const [examTime, setExamTime] = useState("10:00 AM");
  const [examVenue, setExamVenue] = useState("Main Block - Hall 101");
  const [examMaxMarks, setExamMaxMarks] = useState("100");
  const [creatingExam, setCreatingExam] = useState(false);

  const [queryTargetScope, setQueryTargetScope] = useState<string>(
    session.role === "STUDENT"
      ? "DEPT_FACULTY_AND_ADMIN"
      : session.role === "FACULTY"
      ? "ALL_DEPT_STUDENTS"
      : "ALL_STUDENTS"
  );
  const [queryRecipientId, setQueryRecipientId] = useState<string>("");
  const [querySubject, setQuerySubject] = useState<string>("");
  const [queryMessage, setQueryMessage] = useState<string>("");
  const [sendingQuery, setSendingQuery] = useState(false);

  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  React.useEffect(() => {
    if (!navMenuOpen) return;
    function handleNavOutsideClick(e: MouseEvent) {
      if (navMenuRef.current && !navMenuRef.current.contains(e.target as Node)) {
        setNavMenuOpen(false);
      }
    }
    function handleNavEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setNavMenuOpen(false);
    }
    document.addEventListener("mousedown", handleNavOutsideClick);
    document.addEventListener("keydown", handleNavEscape);
    return () => {
      document.removeEventListener("mousedown", handleNavOutsideClick);
      document.removeEventListener("keydown", handleNavEscape);
    };
  }, [navMenuOpen]);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem("edutrack-theme");
      if (saved === "dark" || saved === "light") {
        setTheme(saved);
      } else if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
        setTheme("dark");
      }
    } catch {}
  }, []);

  React.useEffect(() => {
    try {
      window.localStorage.setItem("edutrack-theme", theme);
    } catch {}
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
  }, [theme]);

  const canManageAcademics = session.role === "FACULTY" || session.role === "ADMIN";
  const myStudentYear = getYearFromSemester(profile.semester);

  const visibleCalendarRows = useMemo(
    () => calendarEntries.filter((c) => c.semester === calendarFilterSem),
    [calendarEntries, calendarFilterSem]
  );

  const activeTimetableGrid = useMemo(() => {
    const targetDept =
      session.role === "STUDENT"
        ? profile.department || "AI&DS"
        : session.role === "ADMIN"
        ? adminTimetableDept || ttDept
        : ttDept;
    const targetSem = session.role === "STUDENT" ? profile.semester ?? 1 : ttSem;
    return buildDepartmentTimetable(targetDept, targetSem, timetableSlots);
  }, [timetableSlots, session.role, profile.department, profile.semester, adminTimetableDept, ttDept, ttSem]);

  const unreadNotificationsCount = useMemo(
    () => queries.filter((q) => !q.isRead && q.senderId !== session.userId).length,
    [queries, session.userId]
  );

  const avgAttendanceNum =
    rows.length > 0
      ? Number((rows.reduce((sum, r) => sum + r.attendancePct, 0) / rows.length).toFixed(1))
      : 100;

  const avgAttendance = avgAttendanceNum.toFixed(1);

  const pendingFeeAmount = feeRows
    .filter((f) => f.feeStatus === "Pending")
    .reduce((sum, f) => sum + f.amount, 0);

  const totalCredits = rows.reduce((sum, r) => sum + r.course.credits, 0);

  function handleCertificateUpload(
    field: "marksheet10Url" | "marksheet11Url" | "marksheet12Url" | "tcUrl",
    label: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2000000) {
      setNotice(`${label} must be under 2 MB.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : null;
      if (!dataUrl) return;
      setSavingProfile(true);
      setNotice(null);
      try {
        const res = await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [field]: dataUrl }),
        });
        const data = await res.json();
        if (!res.ok) {
          setNotice(data.error || `Could not upload ${label}.`);
        } else {
          setProfile(data.profile);
          setNotice(`${label} saved in personal details.`);
        }
      } catch {
        setNotice(`Network error while uploading ${label}.`);
      } finally {
        setSavingProfile(false);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleCalendarScanChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice("Please select an image of the academic calendar to scan.");
      return;
    }
    if (file.size > 2000000) {
      setNotice("Calendar scan image must be under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCalScanImage(reader.result);
        setNotice("Scanned academic calendar image attached. Fill details & save.");
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSaveCalendarEntry(e: React.FormEvent) {
    e.preventDefault();
    if (session.role !== "ADMIN") return;
    setSavingCalendar(true);
    setNotice(null);
    try {
      const res = await fetch("/api/academic-calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          semester: calFormSem,
          date: calDate,
          dayLabel: calDayLabel,
          particulars: calParticulars,
          isWorkingDay: calIsWorkingDay,
          workingDayNo: calWorkingDayNo ? Number(calWorkingDayNo) : null,
          scanImageUrl: calScanImage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Could not save calendar entry.");
        setSavingCalendar(false);
        return;
      }
      setCalendarEntries((prev) => {
        const filtered = prev.filter(
          (item) => !(item.semester === data.entry.semester && item.date === data.entry.date)
        );
        return [...filtered, data.entry].sort(
          (a, b) => a.semester - b.semester || a.date.localeCompare(b.date)
        );
      });
      setCalendarFilterSem(calFormSem);
      setCalParticulars("");
      setCalWorkingDayNo("");
      setCalScanImage(null);
      setNotice(
        `Saved Semester ${calFormSem} calendar entry and updated 8-period working-day timetables.`
      );
      router.refresh();
    } catch {
      setNotice("Network error while saving calendar entry.");
    } finally {
      setSavingCalendar(false);
    }
  }

  async function handleAssignClassAdvisor(e: React.FormEvent) {
    e.preventDefault();
    if (session.role !== "ADMIN") return;
    setSavingAdvisor(true);
    setNotice(null);
    try {
      const res = await fetch("/api/class-advisors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          department: advisorDept,
          academicYear: advisorYear,
          advisorId: advisorFacultyId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Could not assign Class Advisor.");
        setSavingAdvisor(false);
        return;
      }
      setClassAdvisors((prev) => {
        const filtered = prev.filter(
          (item) =>
            !(
              item.department === data.assignment.department &&
              item.academicYear === data.assignment.academicYear
            )
        );
        return [...filtered, data.assignment].sort(
          (a, b) =>
            a.department.localeCompare(b.department) || a.academicYear - b.academicYear
        );
      });
      setNotice(
        `Assigned ${data.assignment.advisor.name} as Class Advisor for ${data.assignment.department} Year ${data.assignment.academicYear}.`
      );
      router.refresh();
    } catch {
      setNotice("Network error while assigning Class Advisor.");
    } finally {
      setSavingAdvisor(false);
    }
  }

  function handleAvatarFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice("Please choose an image file.");
      return;
    }
    if (file.size > 1200000) {
      setNotice("Image must be under 1.2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      if (!result) return;
      setSavingProfile(true);
      setNotice(null);
      try {
        const res = await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ avatarUrl: result }),
        });
        const data = await res.json();
        if (!res.ok) {
          setNotice(data.error || "Could not update profile picture.");
        } else {
          setProfile(data.profile);
          setNotice("Profile picture updated.");
        }
      } catch {
        setNotice("Network error while uploading picture.");
      } finally {
        setSavingProfile(false);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleRemoveAvatar() {
    setSavingProfile(true);
    setNotice(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: null }),
      });
      const data = await res.json();
      if (res.ok) {
        setProfile(data.profile);
        setNotice("Profile picture removed.");
      }
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSavePersonalDetails(e: React.FormEvent) {
    e.preventDefault();
    if (session.role === "STUDENT") return;
    setSavingProfile(true);
    setNotice(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phoneInput,
          dateOfBirth: dobInput,
          address: addressInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Could not save personal details.");
      } else {
        setProfile(data.profile);
        setNotice("Personal details saved.");
      }
    } catch {
      setNotice("Network error while saving personal details.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleFacultyCheckInToday() {
    if (session.role !== "FACULTY") return;
    setCheckingIn(true);
    setNotice(null);
    try {
      const res = await fetch("/api/faculty-checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: todayDate }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Check-in failed.");
        setCheckingIn(false);
        return;
      }
      setCheckIns(data.checkIns);
      setNotice(`Checked in for today (${todayDate}).`);
      router.refresh();
    } catch {
      setNotice("Network error while checking in.");
    } finally {
      setCheckingIn(false);
    }
  }

  function getSelectedPeriodStatus(row: EnrollmentRow): string {
    const key = `${row.id}:${attendanceDate}:P${selectedPeriod}`;
    if (statusByEnrollment[key]) return statusByEnrollment[key];
    const match = (row.periodLogs || []).find(
      (rec) => rec.date === attendanceDate && rec.periodNumber === selectedPeriod
    );
    return match ? match.status : "PRESENT";
  }

  async function savePeriodAttendance(row: EnrollmentRow) {
    setSavingId(row.id);
    setNotice(null);
    const chosenStatus = getSelectedPeriodStatus(row);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentId: row.id,
          date: attendanceDate,
          periodNumber: selectedPeriod,
          status: chosenStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Could not save period attendance.");
        return;
      }
      setRows((prev) =>
        prev.map((item) =>
          item.id === row.id
            ? {
                ...data.enrollment,
                canMarkAttendance: item.canMarkAttendance,
                periodLogs: data.enrollment.periodLogs || item.periodLogs || [],
              }
            : item
        )
      );
      setNotice(
        `Saved Period ${selectedPeriod} (${chosenStatus}) for ${row.user.name} on ${attendanceDate}.`
      );
    } catch {
      setNotice("Network error while saving period attendance.");
    } finally {
      setSavingId(null);
    }
  }

  function handleStudentFeeReceiptUpload(feeId: string, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice("Please scan or upload an image of your fee receipt.");
      return;
    }
    if (file.size > 1800000) {
      setNotice("Receipt image must be under 1.8 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : null;
      if (!dataUrl) return;
      setSavingId(feeId);
      setNotice(null);
      try {
        const res = await fetch("/api/student-fees", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ feeId, receiptUrl: dataUrl }),
        });
        const data = await res.json();
        if (!res.ok) {
          setNotice(data.error || "Could not upload receipt.");
          return;
        }
        setFeeRows((prev) =>
          prev.map((item) =>
            item.id === feeId
              ? {
                  ...item,
                  feeStatus: data.fee.feeStatus,
                  receiptUrl: data.fee.receiptUrl,
                }
              : item
          )
        );
        setNotice("Fee receipt scanned & uploaded. Fee marked as Paid.");
      } catch {
        setNotice("Network error while uploading receipt.");
      } finally {
        setSavingId(null);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleCreateExam(e: React.FormEvent) {
    e.preventDefault();
    if (!canManageAcademics) return;
    setCreatingExam(true);
    setNotice(null);
    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: examTitle,
          courseId: examCourseId,
          examDate,
          examTime,
          venue: examVenue,
          maxMarks: Number(examMaxMarks),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Failed to create exam.");
        setCreatingExam(false);
        return;
      }
      setExams((prev) =>
        [...prev, data.exam].sort((a, b) =>
          `${a.examDate} ${a.examTime}`.localeCompare(`${b.examDate} ${b.examTime}`)
        )
      );
      setExamTitle("");
      setNotice(`Scheduled upcoming exam: ${data.exam.title}.`);
    } catch {
      setNotice("Network error while scheduling exam.");
    } finally {
      setCreatingExam(false);
    }
  }

  async function handleSendQuery(e: React.FormEvent) {
    e.preventDefault();
    setSendingQuery(true);
    setNotice(null);
    try {
      const res = await fetch("/api/queries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: querySubject,
          message: queryMessage,
          targetScope: queryTargetScope,
          recipientId: queryRecipientId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Could not send report.");
        setSendingQuery(false);
        return;
      }
      setQueries((prev) => [data.query, ...prev]);
      setQuerySubject("");
      setQueryMessage("");
      setNotice("Query / report sent.");
    } catch {
      setNotice("Network error while sending report.");
    } finally {
      setSendingQuery(false);
    }
  }

  async function handleOpenNotifications() {
    setNotificationsOpen(true);
    if (unreadNotificationsCount > 0) {
      await fetch("/api/queries", { method: "PATCH" }).catch(() => {});
      setQueries((prev) =>
        prev.map((q) => (q.senderId !== session.userId ? { ...q, isRead: true } : q))
      );
    }
  }

  const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    ...(session.role !== "ADMIN"
      ? [{ key: "overview" as TabKey, label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> }]
      : []),
    { key: "courses", label: "Courses & LMS", icon: <BookOpen className="h-4 w-4" /> },
    { key: "calendar", label: "Academic Calendar", icon: <CalendarDays className="h-4 w-4" /> },
    { key: "timetable", label: "8-Period Timetable", icon: <Table2 className="h-4 w-4" /> },
    ...(session.role !== "ADMIN"
      ? [
          {
            key: "attendance" as TabKey,
            label: session.role === "FACULTY" ? "Period Attendance" : "Attendance",
            icon: <CalendarCheck2 className="h-4 w-4" />,
          },
        ]
      : []),
    { key: "exams", label: "Upcoming Exams", icon: <CalendarClock className="h-4 w-4" /> },
    { key: "fees", label: "Fees & Finance", icon: <CreditCard className="h-4 w-4" /> },
    ...(session.role === "ADMIN"
      ? [
          {
            key: "advisors" as TabKey,
            label: "Class Advisors",
            icon: <UserCheck className="h-4 w-4" />,
          },
        ]
      : []),
    { key: "queries", label: "Queries & Reports", icon: <MessageSquarePlus className="h-4 w-4" /> },
    ...(session.role !== "STUDENT"
      ? [
          {
            key: "directory" as TabKey,
            label: session.role === "FACULTY" ? "Student Details" : "Staff & Students",
            icon: <Users className="h-4 w-4" />,
          },
        ]
      : []),
  ];

  const studentMembers = visibleMembers.filter((m) => m.role === "STUDENT");
  const facultyMembers = visibleMembers.filter((m) => m.role === "FACULTY");
  const currentBackdrop = TAB_BACKDROPS[activeTab];

  const certificateItems: Array<{
    key: "marksheet10Url" | "marksheet11Url" | "marksheet12Url" | "tcUrl";
    label: string;
    value: string | null;
  }> = [
    { key: "marksheet10Url", label: "10th Marksheet", value: profile.marksheet10Url },
    { key: "marksheet11Url", label: "11th Marksheet", value: profile.marksheet11Url },
    { key: "marksheet12Url", label: "12th Marksheet", value: profile.marksheet12Url },
    { key: "tcUrl", label: "Transfer Certificate (TC)", value: profile.tcUrl },
  ];

  return (
    <div className={`edutrack-surface-grey min-h-screen flex bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-[#1b1f28] dark:via-[#222732] dark:to-[#1d222c] text-slate-900 dark:text-slate-100 relative overflow-x-hidden ${TAB_ACCENT_CLASS[activeTab]}`}>
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <img
            key={activeTab}
            src={currentBackdrop.src}
            alt={currentBackdrop.alt}
            onError={(e) => {
              if (e.currentTarget.src !== currentBackdrop.fallback) {
                e.currentTarget.src = currentBackdrop.fallback;
              }
            }}
            className="h-full w-full object-cover scale-110 blur-xl saturate-125 opacity-35 transition-all duration-500"
          />
          <div className="absolute inset-0 edutrack-tab-wash backdrop-blur-md transition-colors duration-500" />
        </div>

        <header className="h-16 bg-white/90 dark:bg-[#242a36]/88 backdrop-blur-md border-b border-indigo-100 dark:border-slate-500/30 px-6 flex items-center justify-between relative z-40">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={navMenuOpen}
              aria-label="Open navigation drawer"
              onClick={() => setNavMenuOpen(true)}
              className="edutrack-tactile flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200 bg-white dark:bg-[#272d3a] text-slate-800 shadow-sm hover:bg-indigo-50 cursor-pointer shrink-0"
            >
              <span className="flex flex-col items-center justify-center gap-[3.5px]">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
              </span>
            </button>
            <h1 className="text-base font-bold edutrack-tab-title">
            {navItems.find((n) => n.key === activeTab)?.label || "Overview"}
          </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-600 dark:text-slate-300 font-medium hidden sm:inline">
              {profile.email}
            </span>
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              aria-label="Open personal details and documents"
              className="flex items-center gap-2 rounded-xl border border-indigo-200/80 bg-white dark:bg-[#272d3a]/85 hover:bg-white dark:bg-[#272d3a] px-2.5 py-1.5 text-left transition cursor-pointer"
            >
              <AvatarBadge name={profile.name} avatarUrl={profile.avatarUrl} sizeClass="h-7 w-7 text-[11px]" />
              <span className="hidden lg:inline text-xs font-semibold text-slate-800 max-w-[120px] truncate">
                {profile.name}
              </span>
            </button>
            <button
              type="button"
              onClick={handleOpenNotifications}
              aria-label="Open notifications"
              className="relative h-10 w-10 rounded-xl border border-pink-200/80 bg-white dark:bg-[#272d3a]/85 hover:bg-white dark:bg-[#272d3a] flex items-center justify-center text-pink-700 transition cursor-pointer shrink-0"
            >
              <Bell className="h-4 w-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-semibold flex items-center justify-center">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>
              <LogoutButton />
          </div>
        </header>

        <main
          key={activeTab}
          className={`p-6 max-w-6xl w-full mx-auto space-y-6 relative z-10 isolate ${TAB_ANIMATION_CLASS[activeTab]}`}
        >
          {session.role === "STUDENT" && profile.hasArrears && (
            <div className="rounded-xl border border-rose-300 bg-rose-50/95 px-4 py-3 text-xs text-rose-800 flex items-center gap-2.5 shadow-sm">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <span className="font-semibold">Arrears Alert:</span> {profile.arrearsNote || "Arrears recorded."}
              </div>
            </div>
          )}

          {notice && (
            <div className="rounded-xl border border-indigo-300 bg-indigo-50/95 px-4 py-2.5 text-xs text-indigo-900 flex items-center gap-2 shadow-sm">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600" />
              <span className="font-medium">{notice}</span>
            </div>
          )}

          <div key={`${adminTimetableDept || ttDept}-${ttSem}-${activeTab}`} className="grid grid-cols-1 sm:grid-cols-3 gap-4 edutrack-kpi-pulse">
            <div className="ios-kpi-indigo text-white rounded-2xl p-5 shadow-lg">
              <div className="text-xs font-medium text-indigo-100">
                {session.role === "STUDENT"
                  ? "Year & Current Semester"
                  : session.role === "ADMIN"
                  ? "Students Fee Paid / Unpaid"
                  : "Department Enrollments"}
              </div>
              <div className="text-xl sm:text-2xl font-bold mt-1 leading-tight break-words">
                {session.role === "STUDENT"
                  ? `Year ${myStudentYear} · Sem ${profile.semester ?? 1}`
                  : session.role === "ADMIN"
                  ? `${adminPaidStudentsCount} Paid · ${adminUnpaidStudentsCount} Unpaid`
                  : rows.length}
              </div>
            </div>

            <div className="ios-kpi-emerald text-white rounded-2xl p-5 shadow-lg space-y-2">
              <div className="text-xs font-medium text-emerald-100">
                {session.role === "FACULTY"
                  ? "My Attendance Percentage"
                  : session.role === "ADMIN"
                  ? "Class Advisors Assigned"
                  : "Overall Attendance"}
              </div>
              <div className="text-2xl font-bold">
                {session.role === "FACULTY"
                  ? `${myFacultyAttendancePct}%`
                  : session.role === "ADMIN"
                  ? `${classAdvisors.length} / ${DEPARTMENTS.length * 4}`
                  : `${avgAttendance}%`}
              </div>
              <div className="h-2 w-full rounded-full bg-white dark:bg-[#272d3a]/30 overflow-hidden">
                <div
                  style={{
                    width: `${
                      session.role === "FACULTY"
                        ? Math.min(100, Math.max(0, myFacultyAttendancePct))
                        : session.role === "ADMIN"
                        ? Math.min(100, (classAdvisors.length / (DEPARTMENTS.length * 4)) * 100)
                        : avgAttendanceNum
                    }%`,
                  }}
                  className="h-full rounded-full bg-white dark:bg-[#272d3a] animate-attendance-bar"
                />
              </div>
            </div>

            <div className="ios-kpi-pink text-white rounded-2xl p-5 shadow-lg">
              <div className="text-xs font-medium text-pink-100">
                {session.role === "STUDENT" ? "Pending 2-Semester Fees" : "Upcoming Exams"}
              </div>
              <div className="text-xl sm:text-2xl font-bold mt-1 leading-tight break-words">
                {session.role === "STUDENT"
                  ? `₹${pendingFeeAmount.toLocaleString("en-IN")}`
                  : exams.length}
              </div>
            </div>
          </div>

          {activeTab === "overview" && (
            <div className="space-y-6">
              {session.role === "ADMIN" && (
                <div className="ios-glass-block edutrack-glass-sheen border border-indigo-100 rounded-2xl overflow-hidden shadow-sm">
                  <div className="px-5 py-4 border-b border-indigo-100 bg-gradient-to-r from-indigo-50 to-purple-50">
                    <h2 className="text-sm font-bold text-indigo-950">
                      Faculty Attendance Percentage
                    </h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="ios-glass-subtle text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-500/30">
                        <tr>
                          <th className="py-3 px-5">Faculty</th>
                          <th className="py-3 px-5">Department</th>
                          <th className="py-3 px-5">Check-In Days</th>
                          <th className="py-3 px-5">Attendance Progress</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {allFacultyAttendance.map((f) => (
                          <tr key={f.id}>
                            <td className="py-3 px-5 font-medium">{f.name}</td>
                            <td className="py-3 px-5 text-slate-600 dark:text-slate-300">{f.department || "—"}</td>
                            <td className="py-3 px-5">{f.checkInCount}</td>
                            <td className="py-3 px-5">
                              <AttendanceProgressBar pct={f.attendancePct} label="Attendance" />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="ios-glass-block edutrack-glass-sheen border border-indigo-100 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-4 border-b border-indigo-100 bg-gradient-to-r from-indigo-50 to-pink-50 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-indigo-950">Course &amp; Record Summary</h2>
                  <span className="text-xs font-semibold text-indigo-700 bg-white dark:bg-[#272d3a] px-3 py-1 rounded-full border border-indigo-200">
                    Total Credits: {totalCredits}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="ios-glass-subtle text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-500/30">
                      <tr>
                        <th className="py-3 px-5">Course</th>
                        {session.role !== "STUDENT" && <th className="py-3 px-5">Student</th>}
                        {session.role === "STUDENT" && <th className="py-3 px-5">Attendance</th>}
                        <th className="py-3 px-5">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rows.map((row) => (
                        <tr key={row.id}>
                          <td className="py-3.5 px-5 font-medium">
                            {row.course.code} — {row.course.title}
                          </td>
                          {session.role !== "STUDENT" && (
                            <td className="py-3.5 px-5">
                              {row.user.name}{" "}
                              <span className="text-xs text-slate-500">
                                (Year {getYearFromSemester(row.user.semester)} · Sem{" "}
                                {row.user.semester ?? 1})
                              </span>
                            </td>
                          )}
                          {session.role === "STUDENT" && (
                            <td className="py-3.5 px-5">
                              <AttendanceProgressBar pct={row.attendancePct} />
                            </td>
                          )}
                          <td className="py-3.5 px-5 font-bold text-indigo-700">{row.grade}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "courses" && (() => {
            const activeCourseDept = session.role === "STUDENT" ? profile.department : (adminTimetableDept || ttDept);
            const displayedCourses = resolveDepartmentCourses(
              activeCourseDept,
              session.role === "STUDENT" ? profile.semester : ttSem,
              courses
            );
            const accents = [
              "from-indigo-500 to-blue-500",
              "from-purple-500 to-fuchsia-500",
              "from-emerald-500 to-teal-500",
            ];

            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {session.role === "STUDENT"
                      ? `${profile.department || "Department"} · Year ${myStudentYear} · Semester ${profile.semester ?? 1} Courses (${displayedCourses.length})`
                      : `${activeCourseDept || "All"} Department Courses (${displayedCourses.length})`}
                  </h2>
                  {session.role === "ADMIN" && (
                    <select
                      aria-label="Filter courses by department"
                      value={adminTimetableDept || ttDept}
                      onChange={(e) => {
                        setAdminTimetableDept(e.target.value);
                        setTtDept(e.target.value);
                      }}
                      className="rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {displayedCourses.map((c, idx) => (
                    <div
                      key={c.id}
                      style={{ animationDelay: `${Math.min(idx, 6) * 45}ms` }} className="edutrack-stagger-item ios-glass-block edutrack-glass-sheen border border-indigo-100 rounded-2xl p-5 space-y-2 shadow-sm hover:shadow-md"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span
                          className={`font-bold text-white bg-gradient-to-r ${
                            accents[idx % accents.length]
                          } px-2.5 py-0.5 rounded-full`}
                        >
                          {c.code}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300 font-medium">
                          {c.department || ""} · {c.term}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{c.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{c.credits} Credits</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {activeTab === "calendar" && (
            <div className="space-y-6">
              {session.role === "ADMIN" && (
                <form
                  onSubmit={handleSaveCalendarEntry}
                  className="ios-glass-block edutrack-glass-sheen border border-amber-200 rounded-2xl p-5 space-y-4 shadow-sm"
                >
                  <div>
                    <h2 className="text-sm font-bold text-amber-950">
                      Add &amp; Scan Academic Calendar (By Semester)
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Add working days, holidays, or exam dates and scan/upload a calendar sheet for any semester (1-8) to construct timetables from it.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Semester
                      </label>
                      <select
                        value={calFormSem}
                        onChange={(e) => setCalFormSem(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                          <option key={s} value={s}>
                            Semester {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        required
                        value={calDate}
                        onChange={(e) => setCalDate(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Day / Week Label
                      </label>
                      <input
                        type="text"
                        value={calDayLabel}
                        onChange={(e) => setCalDayLabel(e.target.value)}
                        placeholder="Monday - W4"
                        className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Working Day No. (Optional)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={calWorkingDayNo}
                        onChange={(e) => setCalWorkingDayNo(e.target.value)}
                        placeholder="e.g. 1"
                        className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Particulars / Event / Holiday
                      </label>
                      <input
                        type="text"
                        required
                        value={calParticulars}
                        onChange={(e) => setCalParticulars(e.target.value)}
                        placeholder="e.g. Regular Classes / CAT I / Pongal Holiday"
                        className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="flex items-end pb-1">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={calIsWorkingDay}
                          onChange={(e) => setCalIsWorkingDay(e.target.checked)}
                          className="rounded border-slate-300"
                        />
                        <span>Is Working Day</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-medium px-3.5 py-2 cursor-pointer">
                      <ScanLine className="h-3.5 w-3.5 text-amber-700" />
                      <span>
                        {calScanImage ? "Scanned Sheet Attached" : "Scan / Upload Calendar Image"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleCalendarScanChange}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="submit"
                      disabled={savingCalendar}
                      className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-medium px-4 py-2 cursor-pointer shadow-sm"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {savingCalendar ? "Saving..." : "Save Calendar & Build Timetable"}
                    </button>
                  </div>
                </form>
              )}

              <div className="ios-glass-block edutrack-glass-sheen border border-amber-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-4 border-b border-amber-100 bg-gradient-to-r from-amber-50 to-pink-50 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Academic Calendar · Semester {calendarFilterSem}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      2026-27 Odd Semester (95 Working Days, CAT I &amp; II, Syllabus Deadlines)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-slate-700">Semester:</label>
                    <select
                      value={calendarFilterSem}
                      onChange={(e) => setCalendarFilterSem(Number(e.target.value))}
                      className="rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-1.5 text-xs font-medium"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>
                          Semester {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="ios-glass-subtle text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-500/30">
                      <tr>
                        <th className="py-3 px-5">Date</th>
                        <th className="py-3 px-5">Day</th>
                        <th className="py-3 px-5">Particulars</th>
                        <th className="py-3 px-5">Working Day</th>
                        <th className="py-3 px-5">Scan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {visibleCalendarRows.map((c) => (
                        <tr key={c.id}>
                          <td className="py-3 px-5 font-medium">{c.date}</td>
                          <td className="py-3 px-5 text-xs text-slate-600 dark:text-slate-300">{c.dayLabel}</td>
                          <td className="py-3 px-5">{c.particulars}</td>
                          <td className="py-3 px-5">
                            {c.isWorkingDay ? (
                              <span className="inline-flex rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-xs font-semibold">
                                Working Day {c.workingDayNo ? `#${c.workingDayNo}` : "Yes"}
                              </span>
                            ) : (
                              <span className="inline-flex rounded-full bg-rose-100 text-rose-700 px-2.5 py-0.5 text-xs font-semibold">
                                Holiday / Event
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-5">
                            {c.scanImageUrl ? (
                              <button
                                type="button"
                                onClick={() => setReceiptPreviewUrl(c.scanImageUrl)}
                                className="inline-flex items-center gap-1 text-xs text-indigo-700 font-semibold cursor-pointer"
                              >
                                <FileImage className="h-3.5 w-3.5" />
                                View Scan
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "timetable" && (
            session.role === "FACULTY" ? (
              <div className="ios-glass-block edutrack-glass-sheen border border-slate-200 dark:border-slate-500/30 rounded-2xl p-6 text-sm text-slate-600 dark:text-slate-300 shadow-sm">
                Timetable view is disabled for faculty accounts.
              </div>
            ) : session.role === "ADMIN" && !adminTimetableDept ? (
              <div className="ios-glass-block edutrack-glass-sheen border border-indigo-200 rounded-2xl p-6 space-y-3 shadow-sm">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Which department timetable do you want to see?
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Select a department to load its timetable.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    aria-label="Select department timetable"
                    value={adminTimetableDept}
                    onChange={(e) => setAdminTimetableDept(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white dark:bg-[#272d3a] px-3.5 py-2 text-sm font-medium text-slate-900 dark:text-slate-100"
                  >
                    <option value="">Choose a department...</option>
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Select semester"
                    value={ttSem}
                    onChange={(e) => setTtSem(Number(e.target.value))}
                    className="rounded-xl border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm font-medium text-slate-900 dark:text-slate-100"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Sem {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (session.role === "STUDENT" && isAiDsFirstYear(profile.department, profile.semester)) ||
              (session.role === "ADMIN" && isAiDsFirstYear(adminTimetableDept, ttSem)) ? (
              <div className="ios-glass-block edutrack-glass-sheen border border-emerald-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-4 border-b border-emerald-100 bg-gradient-to-r from-emerald-50 to-indigo-50 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      AI&amp;DS 1st Year Timetable (Mon-Sat)
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {AIDS_FIRST_YEAR_TIMETABLE_META.preSlot.label} ({AIDS_FIRST_YEAR_TIMETABLE_META.preSlot.time}) · Breaks: 11.05-11.20, 01.00-01.45 (Lunch), 03.25-03.40
                    </p>
                  </div>
                  {session.role === "ADMIN" && (
                    <div className="flex items-center gap-2">
                      <select
                        value={adminTimetableDept}
                        onChange={(e) => setAdminTimetableDept(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-1.5 text-xs font-medium"
                      >
                        <option value="">Change department...</option>
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                      <select
                        value={ttSem}
                        onChange={(e) => setTtSem(Number(e.target.value))}
                        className="rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-1.5 text-xs font-medium"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                          <option key={s} value={s}>
                            Sem {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse min-w-[820px]">
                    <thead className="ios-glass-subtle text-slate-600 dark:text-slate-300 uppercase border-b border-slate-200 dark:border-slate-500/30">
                      <tr>
                        <th className="py-3 px-3 border-r border-slate-200 dark:border-slate-500/30">Day</th>
                        <th className="py-3 px-2.5 border-r border-slate-200 dark:border-slate-500/30">09.00-09.25</th>
                        <th className="py-3 px-2.5 border-r border-slate-200 dark:border-slate-500/30">P1 (09.25-10.15)</th>
                        <th className="py-3 px-2.5 border-r border-slate-200 dark:border-slate-500/30">P2 (10.15-11.05)</th>
                        <th className="py-3 px-2.5 border-r border-slate-200 dark:border-slate-500/30">P3 (11.20-12.10)</th>
                        <th className="py-3 px-2.5 border-r border-slate-200 dark:border-slate-500/30">P4 (12.10-01.00)</th>
                        <th className="py-3 px-2.5 border-r border-slate-200 dark:border-slate-500/30">P5 (01.45-02.35)</th>
                        <th className="py-3 px-2.5 border-r border-slate-200 dark:border-slate-500/30">P6 (02.35-03.25)</th>
                        <th className="py-3 px-2.5">P7 (03.40-04.30)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {AIDS_FIRST_YEAR_TIMETABLE.map((row) => (
                        <tr key={row.day}>
                          <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100 border-r border-slate-200 dark:border-slate-500/30 bg-indigo-50/50 whitespace-nowrap">
                            {row.day}
                          </td>
                          <td className="py-2 px-2 border-r border-slate-200 dark:border-slate-500/30">
                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-2 font-bold text-amber-900">
                              {row.morningSlot}
                            </div>
                          </td>
                          {row.slots.map((slot, idx) => {
                            const isLab = slot.value.includes("LAB");
                            return (
                              <td
                                key={`${row.day}-${slot.period}`}
                                className={`py-2 px-2 ${idx < row.slots.length - 1 ? "border-r border-slate-200 dark:border-slate-500/30" : ""}`}
                              >
                                <div
                                  className={`rounded-xl border p-2 ${
                                    isLab
                                      ? "bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-950 border-indigo-300"
                                      : "bg-white edutrack-drawer-grey dark:bg-[#242a36]/95 text-slate-800 border-slate-200 dark:border-slate-500/30"
                                  }`}
                                >
                                  <div className="font-bold">{slot.value}</div>
                                  {slot.spansNext && (
                                    <div className="text-[10px] text-indigo-700 font-semibold mt-0.5">
                                      → Cont.
                                    </div>
                                  )}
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
            ) : (
              <div className="ios-glass-block edutrack-glass-sheen border border-emerald-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-4 border-b border-emerald-100 bg-gradient-to-r from-emerald-50 to-indigo-50 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      8-Period Working Day Timetable (Mon-Fri)
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Includes 2 x 3-continuous-period Labs per week (Tue P2-P4 &amp; Thu P6-P8), 1 P.E.T period (Fri P7), and 1 Library period (Wed P8).
                    </p>
                  </div>

                  {session.role !== "STUDENT" && (
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={session.role === "ADMIN" ? adminTimetableDept : ttDept}
                        onChange={(e) => {
                          if (session.role === "ADMIN") setAdminTimetableDept(e.target.value);
                          else setTtDept(e.target.value);
                        }}
                        className="rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-1.5 text-xs font-medium"
                      >
                        {session.role === "ADMIN" && (
                          <option value="">Change department...</option>
                        )}
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                      <select
                        value={ttSem}
                        onChange={(e) => setTtSem(Number(e.target.value))}
                        className="rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-1.5 text-xs font-medium"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                          <option key={s} value={s}>
                            Sem {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="ios-glass-subtle text-slate-600 dark:text-slate-300 uppercase border-b border-slate-200 dark:border-slate-500/30">
                      <tr>
                        <th className="py-3 px-3 border-r border-slate-200 dark:border-slate-500/30">Day</th>
                        {PERIODS_1_TO_8.map((p) => (
                          <th key={p} className="py-3 px-3 border-r border-slate-200 dark:border-slate-500/30">
                            P{p}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {DAYS_MON_FRI.map((day) => (
                        <tr key={day}>
                          <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100 border-r border-slate-200 dark:border-slate-500/30 bg-indigo-50/50">
                            {day}
                          </td>
                          {PERIODS_1_TO_8.map((p) => {
                            const slot = activeTimetableGrid.find(
                              (s) => s.dayOfWeek === day && s.periodNumber === p
                            );
                            const badgeStyle =
                              slot?.slotType === "LAB"
                                ? "bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-900 border-indigo-300"
                                : slot?.slotType === "PET"
                                ? "bg-gradient-to-br from-emerald-100 to-teal-100 text-emerald-900 border-emerald-300"
                                : slot?.slotType === "LIBRARY"
                                ? "bg-gradient-to-br from-amber-100 to-yellow-100 text-amber-900 border-amber-300"
                                : "bg-white edutrack-drawer-grey dark:bg-[#242a36]/95 text-slate-800 border-slate-200 dark:border-slate-500/30";

                            return (
                              <td
                                key={p}
                                className="py-2.5 px-2.5 border-r border-slate-200 dark:border-slate-500/30 align-top min-w-[125px]"
                              >
                                <div className={`rounded-xl border p-2 shadow-2xs ${badgeStyle}`}>
                                  <div className="font-bold">
                                    {slot?.courseCode || `P${p}`}
                                  </div>
                                  <div className="text-[11px] leading-snug mt-0.5">
                                    {slot?.courseTitle || slot?.label || "Course"}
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
            )
          )}

          {activeTab === "attendance" && session.role === "STUDENT" && (
            <div className="ios-glass-block edutrack-glass-sheen border border-emerald-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-emerald-100 bg-gradient-to-r from-emerald-50 to-cyan-50 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    My Period Attendance (Year {myStudentYear} · Sem {profile.semester ?? 1})
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Period-wise attendance marked by your Class Advisor and absent dates.
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                  Average: {avgAttendance}%
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {rows.map((row) => {
                  const absentPeriods = (row.periodLogs || [])
                    .filter((p) => p.status === "ABSENT")
                    .map((p) => `${p.date} (P${p.periodNumber})`);

                  return (
                    <div
                      key={row.id}
                      className="px-5 py-4 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {row.course.code} — {row.course.title}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Absent Periods:{" "}
                          {absentPeriods.length > 0 ? (
                            <span className="font-semibold text-rose-700">
                              {absentPeriods.join(", ")}
                            </span>
                          ) : (
                            <span className="text-emerald-700 font-semibold">None</span>
                          )}
                        </div>
                      </div>
                      <AttendanceProgressBar pct={row.attendancePct} label="Course Attendance" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "attendance" && session.role === "FACULTY" && (
            <div className="space-y-6">
              <div className="ios-glass-block edutrack-glass-sheen border border-emerald-200 rounded-2xl p-5 space-y-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                      <Clock className="h-4 w-4 text-emerald-600" />
                      Faculty Check-In (Current Date Only: {todayDate})
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Only the assigned Class Advisor for a department and year can mark period-by-period student attendance.
                    </p>
                  </div>
                  <AttendanceProgressBar pct={myFacultyAttendancePct} label="My Attendance" />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="date"
                    value={todayDate}
                    min={todayDate}
                    max={todayDate}
                    readOnly
                    className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700"
                  />
                  <button
                    type="button"
                    disabled={checkingIn || checkedInToday}
                    onClick={handleFacultyCheckInToday}
                    className="rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-emerald-600 disabled:to-teal-600 text-white text-xs font-semibold px-4 py-2 cursor-pointer shadow-sm"
                  >
                    {checkedInToday
                      ? `Checked In Today (${todayDate})`
                      : checkingIn
                      ? "Checking in..."
                      : `Check In Today (${todayDate})`}
                  </button>
                </div>
              </div>

              <div className="ios-glass-block edutrack-glass-sheen border border-indigo-100 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-4 border-b border-indigo-100 bg-gradient-to-r from-indigo-50 to-emerald-50 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Class Advisor Period Attendance ({session.department || "Unassigned Dept"})
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Day: {getWeekdayNameFromIso(attendanceDate)} · Select Period 1-8 to mark attendance for that period.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor="att-date" className="text-xs font-medium text-slate-700">
                      Date:
                    </label>
                    <input
                      id="att-date"
                      type="date"
                      value={attendanceDate}
                      onChange={(e) => setAttendanceDate(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-1.5 text-xs font-medium"
                    />
                    <label htmlFor="att-period" className="text-xs font-medium text-slate-700">
                      Period:
                    </label>
                    <select
                      id="att-period"
                      value={selectedPeriod}
                      onChange={(e) => setSelectedPeriod(Number(e.target.value))}
                      className="rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-2.5 py-1.5 text-xs font-medium"
                    >
                      {PERIODS_1_TO_8.map((p) => (
                        <option key={p} value={p}>
                          Period {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {rows.length === 0 ? (
                  <div className="p-6 text-sm text-slate-500">
                    No student enrollments found for department &ldquo;{session.department || "none"}&rdquo;.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {rows.map((row) => {
                      const selectedStatus = getSelectedPeriodStatus(row);
                      const stuYear = getYearFromSemester(row.user.semester);
                      const canMark = Boolean(row.canMarkAttendance);
                      const activeDayName = getWeekdayNameFromIso(attendanceDate);
                      const slotForPeriod = timetableSlots.find(
                        (s) =>
                          s.department === row.user.department &&
                          s.semester === (row.user.semester ?? 1) &&
                          s.dayOfWeek === activeDayName &&
                          s.periodNumber === selectedPeriod
                      );

                      return (
                        <div
                          key={row.id}
                          className="px-5 py-4 flex flex-wrap items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5">
                            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                              {row.user.name} ·{" "}
                              <span className="text-indigo-700">
                                P{selectedPeriod}: {slotForPeriod?.label || row.course.code}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500">
                              Year {stuYear} (Sem {row.user.semester ?? 1})
                            </div>
                            <AttendanceProgressBar pct={row.attendancePct} label="Attendance %" />
                          </div>

                          {canMark ? (
                            <div className="flex items-center gap-2">
                              <select
                                aria-label={`Period ${selectedPeriod} status for ${row.user.name}`}
                                value={selectedStatus}
                                onChange={(e) =>
                                  setStatusByEnrollment((prev) => ({
                                    ...prev,
                                    [`${row.id}:${attendanceDate}:P${selectedPeriod}`]: e.target.value,
                                  }))
                                }
                                className="rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-2.5 py-1.5 text-xs font-medium"
                              >
                                <option value="PRESENT">PRESENT</option>
                                <option value="ABSENT">ABSENT</option>
                                <option value="LATE">LATE</option>
                              </select>

                              <button
                                type="button"
                                disabled={savingId === row.id}
                                onClick={() => savePeriodAttendance(row)}
                                className="rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-semibold px-3.5 py-1.5 cursor-pointer"
                              >
                                {savingId === row.id
                                  ? "Saving..."
                                  : `Save Period ${selectedPeriod}`}
                              </button>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 text-slate-600 dark:text-slate-300 px-3 py-1 text-xs font-medium">
                              <ShieldAlert className="h-3.5 w-3.5 text-slate-500" />
                              Advisor Only (Year {stuYear})
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "advisors" && session.role === "ADMIN" && (
            <div className="space-y-6">
              <form
                onSubmit={handleAssignClassAdvisor}
                className="ios-glass-block edutrack-glass-sheen border border-teal-200 rounded-2xl p-5 space-y-4 shadow-sm"
              >
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Assign Faculty as Class Advisor (By Department &amp; Year)
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Every 2 semesters is 1 year (Sem 1-2 = Year 1, Sem 3-4 = Year 2, Sem 5-6 = Year 3, Sem 7-8 = Year 4). Only the assigned Class Advisor can mark student attendance for that department and year.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Department
                    </label>
                    <select
                      value={advisorDept}
                      onChange={(e) => {
                        const nextDept = e.target.value;
                        setAdvisorDept(nextDept);
                        const matching = facultyOptions.filter((f) => f.department === nextDept);
                        setAdvisorFacultyId(matching[0]?.id || "");
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Academic Year (2 Semesters / Year)
                    </label>
                    <select
                      value={advisorYear}
                      onChange={(e) => setAdvisorYear(Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                    >
                      <option value={1}>Year 1 (Sem 1-2)</option>
                      <option value={2}>Year 2 (Sem 3-4)</option>
                      <option value={3}>Year 3 (Sem 5-6)</option>
                      <option value={4}>Year 4 (Sem 7-8)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Class Advisor ({advisorDept} Faculty)
                    </label>
                    <select
                      required
                      value={advisorFacultyId}
                      onChange={(e) => setAdvisorFacultyId(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                    >
                      {deptFacultyList.length === 0 ? (
                        <option value="">No faculty in {advisorDept}</option>
                      ) : (
                        deptFacultyList.map((fac) => (
                          <option key={fac.id} value={fac.id}>
                            {fac.name} ({fac.email})
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingAdvisor || !advisorFacultyId}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 disabled:bg-slate-300 text-white text-xs font-semibold px-4 py-2 cursor-pointer"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  {savingAdvisor ? "Saving Assignment..." : "Save Class Advisor"}
                </button>
              </form>

              <div className="ios-glass-block edutrack-glass-sheen border border-indigo-100 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-4 border-b border-indigo-100 bg-gradient-to-r from-indigo-50 to-teal-50">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Current Class Advisor Assignments</h2>
                </div>
                {classAdvisors.length === 0 ? (
                  <div className="p-6 text-sm text-slate-500">
                    No Class Advisors assigned yet. Select a department, year, and faculty above.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="ios-glass-subtle text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-500/30">
                        <tr>
                          <th className="py-3 px-5">Department</th>
                          <th className="py-3 px-5">Year &amp; Semesters</th>
                          <th className="py-3 px-5">Assigned Class Advisor</th>
                          <th className="py-3 px-5">Email</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {classAdvisors.map((a) => (
                          <tr key={a.id}>
                            <td className="py-3.5 px-5 font-medium">{a.department}</td>
                            <td className="py-3.5 px-5 text-xs text-slate-600 dark:text-slate-300">
                              Year {a.academicYear} (Sem {a.academicYear * 2 - 1}-{a.academicYear * 2})
                            </td>
                            <td className="py-3.5 px-5 font-semibold text-indigo-700">
                              {a.advisor.name}
                            </td>
                            <td className="py-3.5 px-5 text-xs text-slate-600 dark:text-slate-300">{a.advisor.email}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "exams" && (
            <div className="space-y-6">
              {canManageAcademics && (
                <form
                  onSubmit={handleCreateExam}
                  className="ios-glass-block edutrack-glass-sheen border border-rose-200 rounded-2xl p-5 space-y-4 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Publish Upcoming Exam</h2>
                    <span className="text-[11px] font-semibold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
                      {session.role} Access
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Exam Name / Title
                      </label>
                      <input
                        type="text"
                        required
                        value={examTitle}
                        onChange={(e) => setExamTitle(e.target.value)}
                        placeholder="CAT I / Internal Assessment"
                        className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Course</label>
                      <select
                        value={examCourseId}
                        onChange={(e) => setExamCourseId(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                      >
                        {courses.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.code} — {c.title} ({c.term})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Maximum Marks
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={examMaxMarks}
                        onChange={(e) => setExamMaxMarks(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Exam Date
                      </label>
                      <input
                        type="date"
                        required
                        value={examDate}
                        onChange={(e) => setExamDate(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Time Slot
                      </label>
                      <input
                        type="text"
                        required
                        value={examTime}
                        onChange={(e) => setExamTime(e.target.value)}
                        placeholder="10:00 AM"
                        className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Venue / Hall</label>
                      <input
                        type="text"
                        required
                        value={examVenue}
                        onChange={(e) => setExamVenue(e.target.value)}
                        placeholder="Hall B-102"
                        className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={creatingExam}
                    className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-700 hover:to-indigo-700 text-white text-xs font-semibold px-4 py-2 cursor-pointer shadow-sm"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {creatingExam ? "Publishing..." : "Publish Upcoming Exam"}
                  </button>
                </form>
              )}

              <div className="ios-glass-block edutrack-glass-sheen border border-rose-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-4 border-b border-rose-100 bg-gradient-to-r from-rose-50 to-indigo-50 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Upcoming Examinations</h2>
                </div>

                {exams.length === 0 ? (
                  <div className="p-6 text-sm text-slate-500">No upcoming exams scheduled.</div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {exams.map((ex) => (
                      <div
                        key={ex.id}
                        className="px-5 py-4 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            {ex.title}{" "}
                            <span className="text-xs font-semibold text-rose-600">
                              ({ex.course.code} — {ex.course.title})
                            </span>
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                            Date: <span className="font-semibold text-slate-800">{ex.examDate}</span> · Time:{" "}
                            <span className="font-semibold text-slate-800">{ex.examTime}</span> · Venue:{" "}
                            <span className="font-semibold text-slate-800">{ex.venue}</span> · Max Marks:{" "}
                            <span className="font-bold text-indigo-700">{ex.maxMarks}</span>
                          </div>
                        </div>
                        <div className="text-xs text-slate-500">
                          By {ex.createdBy.name} ({ex.createdBy.role})
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "fees" && session.role === "ADMIN" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-2xl p-6 shadow-md">
                <div className="text-xs font-medium text-emerald-100">
                  Total Students Who Paid Fees
                </div>
                <div className="text-3xl font-bold mt-2">{adminPaidStudentsCount}</div>
                <p className="text-xs text-emerald-100 mt-1">
                  Students who have paid their 2-semester fees.
                </p>
              </div>
              <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-2xl p-6 shadow-md">
                <div className="text-xs font-medium text-amber-100">
                  Total Students Who Didn&apos;t Pay Fees
                </div>
                <div className="text-3xl font-bold mt-2">{adminUnpaidStudentsCount}</div>
                <p className="text-xs text-amber-100 mt-1">
                  Students with pending 2-semester fees.
                </p>
              </div>
            </div>
          )}

          {activeTab === "fees" && session.role === "STUDENT" && (
            <div className="ios-glass-block edutrack-glass-sheen border border-amber-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-amber-100 bg-gradient-to-r from-amber-50 to-emerald-50 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    2-Semester Fee Ledger &amp; Receipt Scan
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Academic Fee: ₹1,00,000 +{" "}
                    {profile.isHostel
                      ? "Hostel Fee: ₹75,000"
                      : profile.usesCollegeBus
                      ? "College Bus Fee: ₹7,000"
                      : "No Hostel/Bus Fee"}{" "}
                    every 2 semesters. Scan your receipt to mark as Paid.
                  </p>
                </div>
                <span className="text-xs font-bold text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
                  Pending Total: ₹{pendingFeeAmount.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {feeRows.map((fee) => (
                  <div
                    key={fee.id}
                    className="px-5 py-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {fee.feeType} ·{" "}
                        <span className="text-indigo-700">₹{fee.amount.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        Cycle: <span className="font-semibold text-slate-800">{fee.semesterPair}</span> ·
                        Status:{" "}
                        <span
                          className={
                            fee.feeStatus === "Paid"
                              ? "text-emerald-700 font-bold"
                              : "text-amber-700 font-bold"
                          }
                        >
                          {fee.feeStatus}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {fee.receiptUrl && (
                        <button
                          type="button"
                          onClick={() => setReceiptPreviewUrl(fee.receiptUrl)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] hover:bg-slate-50 text-slate-700 text-xs font-medium px-3 py-1.5 cursor-pointer"
                        >
                          <FileImage className="h-3.5 w-3.5" />
                          View Receipt
                        </button>
                      )}

                      <label className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-semibold px-3.5 py-1.5 cursor-pointer">
                        <Upload className="h-3.5 w-3.5" />
                        <span>
                          {savingId === fee.id
                            ? "Uploading..."
                            : fee.feeStatus === "Paid"
                            ? "Re-Scan Receipt"
                            : "Scan Receipt"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          disabled={savingId === fee.id}
                          onChange={(e) => handleStudentFeeReceiptUpload(fee.id, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "fees" && session.role === "FACULTY" && (
            <div className="ios-glass-block edutrack-glass-sheen border border-amber-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-amber-100 bg-gradient-to-r from-amber-50 to-emerald-50">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Department Student 2-Semester Fees &amp; Receipts ({session.department || "Dept"})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="ios-glass-subtle text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-500/30">
                    <tr>
                      <th className="py-3 px-5">Student</th>
                      <th className="py-3 px-5">Cycle</th>
                      <th className="py-3 px-5">Fee Type &amp; Amount</th>
                      <th className="py-3 px-5">Status</th>
                      <th className="py-3 px-5">Scanned Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {feeRows.map((fee) => (
                      <tr key={fee.id}>
                        <td className="py-3.5 px-5 font-medium">{fee.user.name}</td>
                        <td className="py-3.5 px-5 text-xs text-slate-600 dark:text-slate-300">{fee.semesterPair}</td>
                        <td className="py-3.5 px-5">
                          {fee.feeType} —{" "}
                          <span className="font-semibold">
                            ₹{fee.amount.toLocaleString("en-IN")}
                          </span>
                        </td>
                        <td className="py-3.5 px-5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              fee.feeStatus === "Paid"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {fee.feeStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-5">
                          {fee.receiptUrl ? (
                            <button
                              type="button"
                              onClick={() => setReceiptPreviewUrl(fee.receiptUrl)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] hover:bg-slate-50 text-xs font-medium px-3 py-1 cursor-pointer"
                            >
                              <FileImage className="h-3.5 w-3.5 text-indigo-600" />
                              View Receipt
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">Not uploaded</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "queries" && (
            <div className="space-y-6">
              <form
                onSubmit={handleSendQuery}
                className="ios-glass-block edutrack-glass-sheen border border-purple-200 rounded-2xl p-5 space-y-4 shadow-sm"
              >
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Send Query / Report</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Send To
                    </label>
                    <select
                      value={queryTargetScope}
                      onChange={(e) => {
                        setQueryTargetScope(e.target.value);
                        setQueryRecipientId("");
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                    >
                      {session.role === "STUDENT" && (
                        <option value="DEPT_FACULTY_AND_ADMIN">
                          Faculty ({profile.department || "My Dept"}) &amp; Admin
                        </option>
                      )}
                      {session.role === "FACULTY" && (
                        <>
                          <option value="ALL_DEPT_STUDENTS">
                            All Students ({session.department || "My Dept"})
                          </option>
                          <option value="SPECIFIC_STUDENT">Specific Student</option>
                          <option value="ADMIN">Admin</option>
                        </>
                      )}
                      {session.role === "ADMIN" && (
                        <>
                          <option value="ALL_STUDENTS">All Students</option>
                          <option value="SPECIFIC_STUDENT">Specific Student</option>
                          <option value="ALL_FACULTY">All Faculty</option>
                          <option value="SPECIFIC_FACULTY">Specific Faculty</option>
                        </>
                      )}
                    </select>
                  </div>

                  {(queryTargetScope === "SPECIFIC_STUDENT" ||
                    queryTargetScope === "SPECIFIC_FACULTY") && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Select {queryTargetScope === "SPECIFIC_STUDENT" ? "Student" : "Faculty"}
                      </label>
                      <select
                        required
                        value={queryRecipientId}
                        onChange={(e) => setQueryRecipientId(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                      >
                        <option value="">Choose recipient...</option>
                        {(queryTargetScope === "SPECIFIC_STUDENT"
                          ? studentMembers
                          : facultyMembers
                        ).map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.department || "No Dept"})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Subject</label>
                    <input
                      type="text"
                      required
                      value={querySubject}
                      onChange={(e) => setQuerySubject(e.target.value)}
                      placeholder="Enter query or announcement subject"
                      className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Message</label>
                    <textarea
                      required
                      rows={3}
                      value={queryMessage}
                      onChange={(e) => setQueryMessage(e.target.value)}
                      placeholder="Write your report or message..."
                      className="w-full rounded-lg border border-slate-300 bg-white dark:bg-[#272d3a] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={sendingQuery}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-semibold px-4 py-2 cursor-pointer shadow-sm"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  {sendingQuery ? "Sending..." : "Send Report"}
                </button>
              </form>

              <div className="ios-glass-block edutrack-glass-sheen border border-purple-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-4 border-b border-purple-100 bg-gradient-to-r from-purple-50 to-blue-50">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Queries &amp; Reports Feed</h2>
                </div>
                {queries.length === 0 ? (
                  <div className="p-6 text-sm text-slate-500">No queries or reports yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {queries.map((q) => (
                      <div key={q.id} className="px-5 py-4 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{q.subject}</div>
                          <span className="text-[11px] font-semibold bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full">
                            {q.targetScope.replaceAll("_", " ")}
                            {q.recipient ? ` → ${q.recipient.name}` : ""}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700">{q.message}</p>
                        <div className="text-[11px] text-slate-500">
                          From {q.sender.name} ({q.sender.role}
                          {q.sender.department ? ` · ${q.sender.department}` : ""})
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "directory" && session.role !== "STUDENT" && (
            <div className="ios-glass-block edutrack-glass-sheen border border-pink-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-pink-100 bg-gradient-to-r from-pink-50 to-sky-50">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {session.role === "FACULTY"
                    ? `Student Personal Details (${session.department || "Dept"})`
                    : "Faculty & Student Personal Details"}
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="ios-glass-subtle text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-500/30">
                    <tr>
                      <th className="py-3 px-5">Member</th>
                      <th className="py-3 px-5">ID, Dept, Year &amp; Sem</th>
                      <th className="py-3 px-5">Contact</th>
                      <th className="py-3 px-5">Certificates (10th/11th/12th/TC)</th>
                      <th className="py-3 px-5">Address</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visibleMembers.map((m) => (
                      <tr key={m.id}>
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <AvatarBadge
                              name={m.name}
                              avatarUrl={m.avatarUrl}
                              sizeClass="h-8 w-8 text-xs"
                            />
                            <div>
                              <div className="font-bold text-slate-900 dark:text-slate-100">{m.name}</div>
                              <div className="text-xs font-semibold text-indigo-600">{m.role}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-xs text-slate-600 dark:text-slate-300">
                          <div>{m.codeId || "—"}</div>
                          <div>
                            {m.department || "—"}
                            {m.role === "STUDENT"
                              ? ` · Year ${getYearFromSemester(m.semester)} · Sem ${m.semester ?? 1}`
                              : ""}
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-xs text-slate-600 dark:text-slate-300">
                          <div>{m.email}</div>
                          <div>{m.phone || "—"}</div>
                        </td>
                        <td className="py-3.5 px-5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                          <div className="flex flex-wrap gap-1.5">
                            {m.marksheet10Url && (
                              <button
                                type="button"
                                onClick={() => setReceiptPreviewUrl(m.marksheet10Url || null)}
                                className="text-indigo-700 underline cursor-pointer"
                              >
                                10th
                              </button>
                            )}
                            {m.marksheet11Url && (
                              <button
                                type="button"
                                onClick={() => setReceiptPreviewUrl(m.marksheet11Url || null)}
                                className="text-indigo-700 underline cursor-pointer"
                              >
                                11th
                              </button>
                            )}
                            {m.marksheet12Url && (
                              <button
                                type="button"
                                onClick={() => setReceiptPreviewUrl(m.marksheet12Url || null)}
                                className="text-indigo-700 underline cursor-pointer"
                              >
                                12th
                              </button>
                            )}
                            {m.tcUrl && (
                              <button
                                type="button"
                                onClick={() => setReceiptPreviewUrl(m.tcUrl || null)}
                                className="text-indigo-700 underline cursor-pointer"
                              >
                                TC
                              </button>
                            )}
                            {!m.marksheet10Url &&
                              !m.marksheet11Url &&
                              !m.marksheet12Url &&
                              !m.tcUrl && <span>—</span>}
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-xs text-slate-600 dark:text-slate-300">
                          {m.address || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        
      {user?.role === "ADMIN" && <AdminAccountsManager />}
    </main>
      </div>

      {receiptPreviewUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#272d3a] rounded-2xl max-w-lg w-full p-4 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Document Preview</h3>
              <button
                type="button"
                onClick={() => setReceiptPreviewUrl(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {receiptPreviewUrl.startsWith("data:application/pdf") ? (
              <iframe
                src={receiptPreviewUrl}
                title="PDF Document Preview"
                className="w-full h-[65vh] rounded-xl border border-slate-200 dark:border-slate-500/30"
              />
            ) : (
              <img
                src={receiptPreviewUrl}
                alt="Document preview"
                className="w-full max-h-[70vh] object-contain rounded-xl border border-slate-200 dark:border-slate-500/30"
              />
            )}
          </div>
        </div>
      )}

      {notificationsOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#272d3a] border border-slate-200 dark:border-slate-500/30 rounded-2xl max-w-lg w-full p-5 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-indigo-600" />
                <h2 className="text-sm font-semibold">Notifications &amp; Reports</h2>
              </div>
              <button
                type="button"
                onClick={() => setNotificationsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {queries.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No notifications yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {queries.map((q) => (
                  <div key={q.id} className="py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{q.subject}</span>
                      <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
                        {q.sender.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{q.message}</p>
                    <div className="text-[10px] text-slate-400">
                      From {q.sender.name} ({q.sender.department || "General"})
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {profileModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#272d3a] border border-slate-200 dark:border-slate-500/30 rounded-2xl max-w-2xl w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3.5">
                <AvatarBadge
                  name={profile.name}
                  avatarUrl={profile.avatarUrl}
                  sizeClass="h-14 w-14 text-base"
                />
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Personal Details · {profile.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {profile.role} · {profile.department || "No department"}
                    {session.role === "STUDENT"
                      ? ` · Year ${myStudentYear} · Sem ${profile.semester ?? 1}`
                      : ""}{" "}
                    · {profile.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                aria-label="Close profile modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-medium px-3.5 py-2 cursor-pointer">
                <Camera className="h-3.5 w-3.5" />
                <span>{savingProfile ? "Saving..." : "Change Profile Picture"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFileChange}
                  disabled={savingProfile}
                  className="hidden"
                />
              </label>
              {profile.avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  disabled={savingProfile}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3 py-2 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Picture
                </button>
              )}
            </div>

            <div className="space-y-3 rounded-2xl bg-indigo-50/60 border border-indigo-100 p-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                  Required Academic Documents (10th, 11th, 12th Marksheet &amp; TC)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Upload or scan your 10th Marksheet, 11th Marksheet, 12th Marksheet, and Transfer Certificate (TC).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {certificateItems.map((doc) => (
                  <div
                    key={doc.key}
                    className="rounded-xl bg-white dark:bg-[#272d3a] border border-slate-200 dark:border-slate-500/30 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{doc.label}</span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          doc.value
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {doc.value ? "Uploaded" : "Required"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold px-2.5 py-1.5 cursor-pointer">
                        <Upload className="h-3 w-3" />
                        <span>{doc.value ? "Replace" : `Upload ${doc.label}`}</span>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          aria-label={doc.label}
                          disabled={savingProfile}
                          onChange={(e) => handleCertificateUpload(doc.key, doc.label, e)}
                          className="hidden"
                        />
                      </label>

                      {doc.value && (
                        <button
                          type="button"
                          onClick={() => setReceiptPreviewUrl(doc.value)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-[11px] font-medium px-2.5 py-1.5 cursor-pointer"
                        >
                          <FileImage className="h-3 w-3" />
                          View
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {session.role === "STUDENT" ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 dark:border-slate-500/30/70 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">ID Number</div>
                    <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">{profile.codeId || "—"}</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 dark:border-slate-500/30/70 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Department, Year &amp; Sem
                    </div>
                    <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                      {profile.department || "—"} · Year {myStudentYear} · Sem {profile.semester ?? 1}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 dark:border-slate-500/30/70 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">Phone Number</div>
                    <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">{profile.phone || "—"}</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 dark:border-slate-500/30/70 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">Date of Birth</div>
                    <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">{profile.dateOfBirth || "—"}</div>
                  </div>
                  <div className="sm:col-span-2 rounded-xl bg-slate-50 border border-slate-200 dark:border-slate-500/30/70 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Residential Address
                    </div>
                    <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">{profile.address || "—"}</div>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setProfileModalOpen(false)}
                    className="rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium px-4 py-2 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSavePersonalDetails} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={dobInput}
                      onChange={(e) => setDobInput(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Residential Address
                  </label>
                  <input
                    type="text"
                    value={addressInput}
                    onChange={(e) => setAddressInput(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setProfileModalOpen(false)}
                    className="rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium px-4 py-2 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-medium px-4 py-2 cursor-pointer"
                  >
                    {savingProfile ? "Saving..." : "Save Personal Details"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {navMenuOpen && (
        <div
          className="fixed inset-0 z-[130] flex"
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard navigation"
        >
          <button
            type="button"
            aria-label="Close navigation drawer"
            onClick={() => setNavMenuOpen(false)}
            className="edutrack-backdrop-in fixed inset-0 bg-slate-950/40 backdrop-blur-[2px] cursor-pointer"
          />
          <aside
            ref={navMenuRef}
            className="edutrack-drawer-slide relative z-10 flex h-full w-72 max-w-[82vw] flex-col justify-between border-r border-white/60 dark:border-slate-500/30 bg-white/95 edutrack-drawer-grey dark:bg-[#242a36]/95 backdrop-blur-xl p-5 shadow-2xl"
          >
            <div className="space-y-5 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-500/30/80 pb-3.5">
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100">EduTrack</div>
                  <div className="text-[11px] text-slate-500">
                    {profile.department || "Academic Suite"}
                    {session.role === "STUDENT"
                      ? ` · Year ${myStudentYear} · Sem ${profile.semester ?? 1}`
                      : ""}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close navigation drawer"
                  onClick={() => setNavMenuOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="space-y-1 text-sm">
                {navItems.map((item) => {
                  const active = activeTab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.key);
                        setNotice(null);
                        setNavMenuOpen(false);
                      }}
                      className={`edutrack-nav-pill w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium cursor-pointer ${
                        active
                          ? "edutrack-tab-pill font-semibold"
                          : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="pt-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={theme === "dark"}
                  onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
                  className="w-full flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-400/30 bg-slate-50/90 dark:bg-[#313847]/90 px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-indigo-50/80 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    {theme === "dark" ? (
                      <Sun className="h-4 w-4 text-amber-400" />
                    ) : (
                      <Moon className="h-4 w-4 text-indigo-600" />
                    )}
                    <span>Dark Mode</span>
                  </span>
                  <span
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                      theme === "dark" ? "bg-indigo-600" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        theme === "dark" ? "translate-x-4.5" : "translate-x-1"
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-500/30/80 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setNavMenuOpen(false);
                  setProfileModalOpen(true);
                }}
                className="flex-1 min-w-0 rounded-xl border border-indigo-200/80 bg-indigo-50/70 hover:bg-indigo-100/80 p-2.5 flex items-center gap-2.5 text-left transition cursor-pointer"
              >
                <AvatarBadge name={profile.name} avatarUrl={profile.avatarUrl} sizeClass="h-8 w-8 text-xs" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{profile.name}</div>
                  <div className="text-[10px] text-indigo-700 truncate">Personal details &amp; docs</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setNavMenuOpen(false);
                  handleOpenNotifications();
                }}
                aria-label="Open notifications"
                className="relative h-11 w-11 rounded-xl border border-pink-200/80 bg-pink-50/70 hover:bg-pink-100/80 flex items-center justify-center text-pink-700 transition cursor-pointer shrink-0"
              >
                <Bell className="h-4 w-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-semibold flex items-center justify-center">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
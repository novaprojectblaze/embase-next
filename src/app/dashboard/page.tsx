import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ensureDepartmentCourses,
  ensureDepartmentCoursesAndEnrollUser,
} from "@/lib/dept-courses";
import { ensureStudentTwoSemesterFees } from "@/lib/student-fees";
import { getAcademicYearFromSemester } from "@/lib/academic-year";
import {
  buildOrRefreshDepartmentTimetable,
  ensureAcademicCalendarForSemester,
} from "@/lib/calendar-timetable";
import {
  AcademicCalendarRow,
  ClassAdvisorItem,
  DashboardClient,
  EnrollmentRow,
  FacultyCheckInItem,
  FacultyAttendanceSummary,
  FacultyOption,
  PeriodLogItem,
  QueryNotificationItem,
  StudentFeeRow,
  TimetableSlotRow,
  UserProfileData,
  VisibleMemberRow,
} from "@/components/DashboardClient";

function computeAttendancePct(createdAt: Date, uniqueDatesCount: number): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const elapsedDays = Math.max(
    1,
    Math.floor((Date.now() - createdAt.getTime()) / msPerDay) + 1
  );
  return Math.min(100, Number(((uniqueDatesCount / elapsedDays) * 100).toFixed(1)));
}

export default async function DashboardPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  const currentUserProfile = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      semester: true,
      isHostel: true,
      usesCollegeBus: true,
      hasArrears: true,
      arrearsNote: true,
      codeId: true,
      phone: true,
      address: true,
      dateOfBirth: true,
      guardianName: true,
      avatarUrl: true,
      marksheet10Url: true,
      marksheet11Url: true,
      marksheet12Url: true,
      tcUrl: true,
      createdAt: true,
    },
  });

  if (!currentUserProfile) redirect("/login");

  const activeSemForCal = currentUserProfile.semester ?? 1;
  await ensureAcademicCalendarForSemester(activeSemForCal);

  if (currentUserProfile.role === "STUDENT") {
    await ensureDepartmentCoursesAndEnrollUser(
      currentUserProfile.id,
      currentUserProfile.department,
      activeSemForCal
    );
    await ensureStudentTwoSemesterFees(
      currentUserProfile.id,
      activeSemForCal,
      currentUserProfile.isHostel,
      currentUserProfile.usesCollegeBus
    );
    await buildOrRefreshDepartmentTimetable(
      currentUserProfile.department || "AI&DS",
      activeSemForCal
    );
  } else if (currentUserProfile.role === "FACULTY" && currentUserProfile.department) {
    for (let sem = 1; sem <= 8; sem++) {
      await ensureDepartmentCourses(currentUserProfile.department, sem);
      await buildOrRefreshDepartmentTimetable(currentUserProfile.department, sem);
    }
    const deptStudents = await prisma.user.findMany({
      where: { role: "STUDENT", department: currentUserProfile.department },
      select: { id: true, semester: true, isHostel: true, usesCollegeBus: true },
    });
    for (const st of deptStudents) {
      await ensureStudentTwoSemesterFees(
        st.id,
        st.semester ?? 1,
        st.isHostel,
        st.usesCollegeBus
      );
    }
  } else if (currentUserProfile.role === "ADMIN") {
    const depts = ["AI&DS", "ECE", "EEE", "CSE", "IT", "FT", "CIVIL", "MECHANICAL", "MBA"];
    for (const d of depts) {
      await buildOrRefreshDepartmentTimetable(d, 1);
    }
    const allStudents = await prisma.user.findMany({
      where: { role: "STUDENT" },
      select: { id: true, semester: true, isHostel: true, usesCollegeBus: true },
    });
    for (const st of allStudents) {
      await ensureStudentTwoSemesterFees(
        st.id,
        st.semester ?? 1,
        st.isHostel,
        st.usesCollegeBus
      );
    }
  }

  const academicCalendar: AcademicCalendarRow[] =
    await prisma.academicCalendarEntry.findMany({
      orderBy: [{ semester: "asc" }, { date: "asc" }],
      select: {
        id: true,
        semester: true,
        title: true,
        date: true,
        dayLabel: true,
        particulars: true,
        isWorkingDay: true,
        workingDayNo: true,
        scanImageUrl: true,
      },
    });

  const timetableSlots: TimetableSlotRow[] = await prisma.timetableSlot.findMany({
    where:
      session.role === "STUDENT"
        ? {
            department: currentUserProfile.department || "AI&DS",
            semester: activeSemForCal,
          }
        : session.role === "FACULTY" && currentUserProfile.department
        ? { department: currentUserProfile.department }
        : undefined,
    orderBy: [{ department: "asc" }, { semester: "asc" }, { periodNumber: "asc" }],
    select: {
      id: true,
      department: true,
      semester: true,
      dayOfWeek: true,
      periodNumber: true,
      slotType: true,
      courseCode: true,
      courseTitle: true,
      label: true,
    },
  });

  const myProfile: UserProfileData = {
    id: currentUserProfile.id,
    name: currentUserProfile.name,
    email: currentUserProfile.email,
    role: currentUserProfile.role,
    department: currentUserProfile.department,
    semester: currentUserProfile.semester,
    isHostel: currentUserProfile.isHostel,
    usesCollegeBus: currentUserProfile.usesCollegeBus,
    hasArrears: currentUserProfile.hasArrears,
    arrearsNote: currentUserProfile.arrearsNote,
    codeId: currentUserProfile.codeId,
    phone: currentUserProfile.phone,
    address: currentUserProfile.address,
    dateOfBirth: currentUserProfile.dateOfBirth,
    guardianName: currentUserProfile.guardianName,
    avatarUrl: currentUserProfile.avatarUrl,
    marksheet10Url: currentUserProfile.marksheet10Url,
    marksheet11Url: currentUserProfile.marksheet11Url,
    marksheet12Url: currentUserProfile.marksheet12Url,
    tcUrl: currentUserProfile.tcUrl,
  };

  const rawAssignments = await prisma.classAdvisorAssignment.findMany({
    include: {
      advisor: {
        select: {
          id: true,
          name: true,
          email: true,
          department: true,
          codeId: true,
        },
      },
    },
    orderBy: [{ department: "asc" }, { academicYear: "asc" }],
  });

  const classAdvisors: ClassAdvisorItem[] = rawAssignments.map((a) => ({
    id: a.id,
    department: a.department,
    academicYear: a.academicYear,
    advisorId: a.advisorId,
    advisor: a.advisor,
  }));

  const myAdvisorYears: number[] =
    session.role === "FACULTY"
      ? classAdvisors
          .filter(
            (a) =>
              a.advisorId === session.userId &&
              (!currentUserProfile.department || a.department === currentUserProfile.department)
          )
          .map((a) => a.academicYear)
      : [];

  const facultyOptions: FacultyOption[] =
    session.role === "ADMIN"
      ? await prisma.user.findMany({
          where: { role: "FACULTY" },
          select: {
            id: true,
            name: true,
            email: true,
            department: true,
            codeId: true,
          },
          orderBy: [{ department: "asc" }, { name: "asc" }],
        })
      : [];

  let studentFees: StudentFeeRow[] = [];
  if (session.role === "STUDENT") {
    studentFees = await prisma.studentFee.findMany({
      where: { userId: session.userId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            department: true,
            semester: true,
            isHostel: true,
            usesCollegeBus: true,
          },
        },
      },
      orderBy: [{ semesterPair: "asc" }, { amount: "desc" }],
    });
  } else if (session.role === "FACULTY") {
    studentFees = await prisma.studentFee.findMany({
      where: {
        user: {
          role: "STUDENT",
          department: session.department || "__NONE__",
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            department: true,
            semester: true,
            isHostel: true,
            usesCollegeBus: true,
          },
        },
      },
      orderBy: [{ user: { name: "asc" } }, { semesterPair: "asc" }, { amount: "desc" }],
    });
  }

  const enrollmentInclude = {
    course: {
      select: {
        id: true,
        code: true,
        title: true,
        credits: true,
        term: true,
        department: true,
      },
    },
    user: {
      select: {
        id: true,
        name: true,
        email: true,
        department: true,
        semester: true,
        hasArrears: true,
        arrearsNote: true,
      },
    },
    records: {
      select: { id: true, date: true, status: true },
      orderBy: { date: "desc" as const },
    },
  };

  let rawEnrollments: Array<{
    id: string;
    attendancePct: number;
    feeStatus: string;
    receiptUrl: string | null;
    grade: string;
    course: { id: string; code: string; title: string; credits: number; term: string; department: string | null };
    user: { id: string; name: string; email: string; department: string | null; semester: number | null; hasArrears: boolean; arrearsNote: string | null };
    records: { id: string; date: string; status: string }[];
  }> = [];

  if (session.role === "STUDENT") {
    const currentTerm = `Sem-${activeSemForCal}`;
    rawEnrollments = await prisma.enrollment.findMany({
      where: {
        userId: session.userId,
        course: {
          term: currentTerm,
          ...(currentUserProfile.department ? { department: currentUserProfile.department } : {}),
        },
      },
      include: enrollmentInclude,
      orderBy: { course: { code: "asc" } },
    });
  } else if (session.role === "FACULTY") {
    const allFacEnr = await prisma.enrollment.findMany({
      where: {
        user: {
          role: "STUDENT",
          department: session.department || "__NONE__",
        },
      },
      include: enrollmentInclude,
      orderBy: [{ user: { name: "asc" } }, { course: { code: "asc" } }],
    });
    rawEnrollments = allFacEnr.filter((r) => r.course.term === `Sem-${r.user.semester ?? 1}`);
  } else {
    rawEnrollments = await prisma.enrollment.findMany({
      where: { user: { role: "STUDENT" } },
      include: enrollmentInclude,
      orderBy: [{ user: { name: "asc" } }, { course: { code: "asc" } }],
    });
  }

  const allPeriodRows = await prisma.periodAttendance.findMany({
    where: { enrollmentId: { in: rawEnrollments.map((e) => e.id) } },
    select: { id: true, enrollmentId: true, date: true, periodNumber: true, status: true },
    orderBy: [{ date: "desc" }, { periodNumber: "asc" }],
  });

  const periodMap = new Map<string, PeriodLogItem[]>();
  for (const p of allPeriodRows) {
    const list = periodMap.get(p.enrollmentId) || [];
    list.push({ id: p.id, date: p.date, periodNumber: p.periodNumber, status: p.status });
    periodMap.set(p.enrollmentId, list);
  }

  const enrollments: EnrollmentRow[] = rawEnrollments.map((r) => {
    const stuYear = getAcademicYearFromSemester(r.user.semester);
    const canMark =
      session.role === "FACULTY" &&
      Boolean(currentUserProfile.department) &&
      r.user.department === currentUserProfile.department &&
      myAdvisorYears.includes(stuYear);

    return {
      ...r,
      canMarkAttendance: canMark,
      periodLogs: periodMap.get(r.id) || [],
    };
  });

  let checkIns: FacultyCheckInItem[] = [];
  let myFacultyAttendancePct = 100;
  let allFacultyAttendance: FacultyAttendanceSummary[] = [];

  if (session.role === "FACULTY") {
    checkIns = await prisma.facultyCheckIn.findMany({
      where: { userId: session.userId },
      select: { id: true, date: true },
      orderBy: { date: "desc" },
    });
    myFacultyAttendancePct = computeAttendancePct(currentUserProfile.createdAt, checkIns.length);
  } else if (session.role === "ADMIN") {
    const facultyList = await prisma.user.findMany({
      where: { role: "FACULTY" },
      select: {
        id: true,
        name: true,
        email: true,
        department: true,
        createdAt: true,
        checkIns: { select: { id: true } },
      },
      orderBy: { name: "asc" },
    });
    allFacultyAttendance = facultyList.map((f) => ({
      id: f.id,
      name: f.name,
      email: f.email,
      department: f.department,
      checkInCount: f.checkIns.length,
      attendancePct: computeAttendancePct(f.createdAt, f.checkIns.length),
    }));
  }

  const allStudentsWithFees =
    session.role === "ADMIN"
      ? await prisma.user.findMany({
          where: { role: "STUDENT" },
          select: { id: true, feeRecords: { select: { feeStatus: true } } },
        })
      : [];

  let adminPaidStudentsCount = 0;
  let adminUnpaidStudentsCount = 0;
  for (const st of allStudentsWithFees) {
    if (st.feeRecords.length === 0 || st.feeRecords.some((f) => f.feeStatus === "Pending")) {
      adminUnpaidStudentsCount += 1;
    } else {
      adminPaidStudentsCount += 1;
    }
  }

  const courses =
    session.role === "STUDENT"
      ? await prisma.course.findMany({
          where: {
            term: `Sem-${activeSemForCal}`,
            ...(currentUserProfile.department ? { department: currentUserProfile.department } : {}),
          },
          select: { id: true, code: true, title: true, credits: true, term: true, department: true },
          orderBy: { code: "asc" },
        })
      : session.role === "FACULTY"
      ? await prisma.course.findMany({
          where: { ...(session.department ? { department: session.department } : {}) },
          select: { id: true, code: true, title: true, credits: true, term: true, department: true },
          orderBy: { code: "asc" },
        })
      : await prisma.course.findMany({
          select: { id: true, code: true, title: true, credits: true, term: true, department: true },
          orderBy: { code: "asc" },
        });

  const exams = await prisma.exam.findMany({
    where:
      session.role === "STUDENT"
        ? {
            course: {
              term: `Sem-${activeSemForCal}`,
              ...(currentUserProfile.department ? { department: currentUserProfile.department } : {}),
            },
          }
        : session.role === "FACULTY"
        ? { course: { ...(session.department ? { department: session.department } : {}) } }
        : undefined,
    include: {
      course: { select: { id: true, code: true, title: true, term: true, department: true } },
      createdBy: { select: { name: true, role: true } },
    },
    orderBy: [{ examDate: "asc" }, { examTime: "asc" }],
  });

  let visibleMembers: VisibleMemberRow[] = [];
  if (session.role === "FACULTY") {
    visibleMembers = await prisma.user.findMany({
      where: {
        role: "STUDENT",
        ...(session.department ? { department: session.department } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        semester: true,
        hasArrears: true,
        arrearsNote: true,
        codeId: true,
        phone: true,
        address: true,
        dateOfBirth: true,
        guardianName: true,
        avatarUrl: true,
        marksheet10Url: true,
        marksheet11Url: true,
        marksheet12Url: true,
        tcUrl: true,
      },
      orderBy: { name: "asc" },
    });
  } else if (session.role === "ADMIN") {
    visibleMembers = await prisma.user.findMany({
      where: { role: { in: ["FACULTY", "STUDENT"] } },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        semester: true,
        hasArrears: true,
        arrearsNote: true,
        codeId: true,
        phone: true,
        address: true,
        dateOfBirth: true,
        guardianName: true,
        avatarUrl: true,
        marksheet10Url: true,
        marksheet11Url: true,
        marksheet12Url: true,
        tcUrl: true,
      },
      orderBy: [{ role: "asc" }, { name: "asc" }],
    });
  }

  const rawQueries = await prisma.queryMessage.findMany({
    include: {
      sender: { select: { id: true, name: true, role: true, department: true } },
      recipient: { select: { id: true, name: true, role: true, department: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const queries: QueryNotificationItem[] = rawQueries
    .filter((q) => {
      if (q.senderId === session.userId || q.recipientId === session.userId) return true;
      if (session.role === "STUDENT") {
        return (
          q.targetScope === "ALL_STUDENTS" ||
          (q.targetScope === "ALL_DEPT_STUDENTS" &&
            q.targetDepartment === currentUserProfile.department)
        );
      }
      if (session.role === "FACULTY") {
        return (
          q.targetScope === "ALL_FACULTY" ||
          (q.targetScope === "DEPT_FACULTY_AND_ADMIN" &&
            q.targetDepartment === session.department)
        );
      }
      if (session.role === "ADMIN") {
        return q.targetScope === "DEPT_FACULTY_AND_ADMIN" || q.targetScope === "ADMIN";
      }
      return false;
    })
    .map((q) => ({
      id: q.id,
      senderId: q.senderId,
      subject: q.subject,
      message: q.message,
      targetScope: q.targetScope,
      targetDepartment: q.targetDepartment,
      recipientId: q.recipientId,
      isRead: q.isRead,
      createdAt: q.createdAt.toISOString(),
      sender: q.sender,
      recipient: q.recipient,
    }));

  return (
    <DashboardClient
      session={session}
      initialProfile={myProfile}
      initialEnrollments={enrollments}
      initialStudentFees={studentFees}
      initialExams={exams}
      initialCheckIns={checkIns}
      myFacultyAttendancePct={myFacultyAttendancePct}
      allFacultyAttendance={allFacultyAttendance}
      adminPaidStudentsCount={adminPaidStudentsCount}
      adminUnpaidStudentsCount={adminUnpaidStudentsCount}
      initialClassAdvisors={classAdvisors}
      facultyOptions={facultyOptions}
      initialCalendar={academicCalendar}
      initialTimetable={timetableSlots}
      courses={courses}
      visibleMembers={visibleMembers}
      initialQueries={queries}
    />
  );
}
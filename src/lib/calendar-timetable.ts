import { prisma } from "@/lib/prisma";
import { ensureDepartmentCourses } from "@/lib/dept-courses";

export const WORKING_DAYS_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
] as const;

export const PERIOD_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

const PDF_SEM1_CALENDAR: Array<{
  date: string;
  dayLabel: string;
  particulars: string;
  isWorkingDay: boolean;
  workingDayNo?: number | null;
}> = [
  { date: "2026-08-18", dayLabel: "Tuesday - W1", particulars: "Induction Program Started", isWorkingDay: false },
  { date: "2026-08-26", dayLabel: "Wednesday", particulars: "MILAD-UN-NABI - HOLIDAY", isWorkingDay: false },
  { date: "2026-09-02", dayLabel: "Wednesday", particulars: "Inaugural function for all first year students", isWorkingDay: false },
  { date: "2026-09-04", dayLabel: "Friday", particulars: "KRISHNA JAYANTHI - HOLIDAY", isWorkingDay: false },
  { date: "2026-09-05", dayLabel: "Saturday", particulars: "Induction program ended", isWorkingDay: false },
  { date: "2026-09-07", dayLabel: "Monday - W4", particulars: "REGULAR CLASS STARTED", isWorkingDay: true, workingDayNo: 1 },
  { date: "2026-09-10", dayLabel: "Thursday", particulars: "Class test 1 - Question Paper Submission", isWorkingDay: true, workingDayNo: 4 },
  { date: "2026-09-14", dayLabel: "Monday - W5", particulars: "VINAYAGAR CHATHURTHI - HOLIDAY", isWorkingDay: false },
  { date: "2026-09-24", dayLabel: "Thursday", particulars: "Class committee meeting 1", isWorkingDay: true, workingDayNo: 14 },
  { date: "2026-09-25", dayLabel: "Friday", particulars: "Last Day to complete Unit 1 / Class test 1 - Sub 4", isWorkingDay: true, workingDayNo: 15 },
  { date: "2026-10-02", dayLabel: "Friday", particulars: "GANDHI JAYANTHI - HOLIDAY", isWorkingDay: false },
  { date: "2026-10-07", dayLabel: "Wednesday", particulars: "CAT I Question Paper Submission", isWorkingDay: true, workingDayNo: 23 },
  { date: "2026-10-15", dayLabel: "Thursday", particulars: "Last Day to complete Unit 2", isWorkingDay: true, workingDayNo: 30 },
  { date: "2026-10-19", dayLabel: "Monday - W10", particulars: "AYUTHAPOOJA - HOLIDAY", isWorkingDay: false },
  { date: "2026-10-20", dayLabel: "Tuesday", particulars: "VIJAYADHASMI - HOLIDAY", isWorkingDay: false },
  { date: "2026-10-26", dayLabel: "Monday - W11", particulars: "Assignment/Seminar/Case study - starts", isWorkingDay: true, workingDayNo: 36 },
  { date: "2026-10-29", dayLabel: "Thursday", particulars: "CAT I STARTS", isWorkingDay: true, workingDayNo: 39 },
  { date: "2026-11-04", dayLabel: "Wednesday", particulars: "CAT I ENDS", isWorkingDay: true, workingDayNo: 44 },
  { date: "2026-11-05", dayLabel: "Thursday", particulars: "MID SEM PRACTICAL STARTS", isWorkingDay: true, workingDayNo: 45 },
  { date: "2026-11-06", dayLabel: "Friday", particulars: "DIWALI - HOLIDAY", isWorkingDay: false },
  { date: "2026-11-16", dayLabel: "Monday - W14", particulars: "Class committee meeting 2", isWorkingDay: true, workingDayNo: 51 },
  { date: "2026-11-20", dayLabel: "Friday", particulars: "Last Day to complete Unit 3", isWorkingDay: true, workingDayNo: 55 },
  { date: "2026-12-09", dayLabel: "Wednesday", particulars: "Last Day to complete Unit 4 / Class test 4 - Sub 5", isWorkingDay: true, workingDayNo: 70 },
  { date: "2026-12-14", dayLabel: "Monday - W18", particulars: "CAT II - Question Paper Submission", isWorkingDay: true, workingDayNo: 73 },
  { date: "2026-12-21", dayLabel: "Monday - W19", particulars: "MID SEM PRACTICAL II STARTS", isWorkingDay: true, workingDayNo: 79 },
  { date: "2026-12-25", dayLabel: "Friday", particulars: "CHRISTMAS - HOLIDAY", isWorkingDay: false },
  { date: "2026-12-29", dayLabel: "Tuesday", particulars: "MID SEM PRACTICAL II ENDS", isWorkingDay: true, workingDayNo: 84 },
  { date: "2026-12-30", dayLabel: "Wednesday", particulars: "Last Day to complete Unit 5", isWorkingDay: true, workingDayNo: 85 },
  { date: "2026-12-31", dayLabel: "Thursday", particulars: "Assignment/Seminar/Case study - Ends", isWorkingDay: true, workingDayNo: 86 },
  { date: "2027-01-01", dayLabel: "Friday", particulars: "NEW YEAR - HOLIDAY", isWorkingDay: false },
  { date: "2027-01-02", dayLabel: "Saturday", particulars: "CAT 2 STARTS", isWorkingDay: true, workingDayNo: 87 },
  { date: "2027-01-08", dayLabel: "Friday", particulars: "CAT 2 ENDS", isWorkingDay: true, workingDayNo: 92 },
  { date: "2027-01-11", dayLabel: "Monday - W22", particulars: "Retest Starts", isWorkingDay: true, workingDayNo: 93 },
  { date: "2027-01-14", dayLabel: "Thursday", particulars: "Pongal - Holiday", isWorkingDay: false },
  { date: "2027-01-15", dayLabel: "Friday", particulars: "Pongal - Holiday", isWorkingDay: false },
  { date: "2027-01-16", dayLabel: "Saturday", particulars: "Pongal - Holiday", isWorkingDay: false },
  { date: "2027-01-18", dayLabel: "Monday - W23", particulars: "END SEMESTER PRACTICAL STARTS", isWorkingDay: true, workingDayNo: 99 },
  { date: "2027-01-20", dayLabel: "Wednesday", particulars: "Assessment report 2", isWorkingDay: false },
  { date: "2027-01-22", dayLabel: "Friday", particulars: "END SEMESTER PRACTICAL ENDS", isWorkingDay: false },
  { date: "2027-01-25", dayLabel: "Monday - W24", particulars: "END SEMESTER THEORY EXAM - SUB1", isWorkingDay: false },
  { date: "2027-01-26", dayLabel: "Tuesday", particulars: "Republic day Holiday", isWorkingDay: false },
  { date: "2027-02-05", dayLabel: "Friday", particulars: "END SEMESTER THEORY EXAM - SUB6", isWorkingDay: false },
];

export async function ensureAcademicCalendarForSemester(semester: number) {
  const sem = Math.max(1, Math.min(8, Number(semester || 1)));
  const existing = await prisma.academicCalendarEntry.findMany({
    where: { semester: sem },
    orderBy: { date: "asc" },
  });

  if (existing.length > 0) return existing;

  const baseEntries =
    sem === 1
      ? PDF_SEM1_CALENDAR.map((item) => ({
          semester: 1,
          title: `JSEC 2026-27 Odd Sem (Sem 1) - ${item.particulars}`,
          date: item.date,
          dayLabel: item.dayLabel,
          particulars: item.particulars,
          isWorkingDay: item.isWorkingDay,
          workingDayNo: item.workingDayNo ?? null,
        }))
      : [
          {
            semester: sem,
            title: `Semester ${sem} Commencement`,
            date: "2027-02-17",
            dayLabel: "Wednesday",
            particulars: `Semester ${sem} Regular Classes Commence`,
            isWorkingDay: true,
            workingDayNo: 1,
          },
          {
            semester: sem,
            title: `Semester ${sem} CAT I`,
            date: "2027-03-29",
            dayLabel: "Monday",
            particulars: `Semester ${sem} Continuous Assessment Test I`,
            isWorkingDay: true,
            workingDayNo: 28,
          },
          {
            semester: sem,
            title: `Semester ${sem} CAT II`,
            date: "2027-05-03",
            dayLabel: "Monday",
            particulars: `Semester ${sem} Continuous Assessment Test II`,
            isWorkingDay: true,
            workingDayNo: 55,
          },
          {
            semester: sem,
            title: `Semester ${sem} End Semester Exams`,
            date: "2027-06-07",
            dayLabel: "Monday",
            particulars: `Semester ${sem} End Semester Practical & Theory Examinations`,
            isWorkingDay: false,
            workingDayNo: null,
          },
        ];

  for (const entry of baseEntries) {
    await prisma.academicCalendarEntry.upsert({
      where: { semester_date: { semester: sem, date: entry.date } },
      update: {},
      create: entry,
    });
  }

  return prisma.academicCalendarEntry.findMany({
    where: { semester: sem },
    orderBy: { date: "asc" },
  });
}

export async function buildOrRefreshDepartmentTimetable(
  department: string,
  semester: number
) {
  const dept = String(department || "AI&DS").trim();
  const sem = Math.max(1, Math.min(8, Number(semester || 1)));
  const term = `Sem-${sem}`;

  await ensureDepartmentCourses(dept, sem);
  await ensureAcademicCalendarForSemester(sem);

  const deptCourses = await prisma.course.findMany({
    where: { department: dept, term },
    orderBy: { code: "asc" },
  });

  const fallbackCourses =
    deptCourses.length > 0
      ? deptCourses
      : [
          { code: `${dept.slice(0, 2).toUpperCase()}101`, title: "Core Engineering I" },
          { code: `${dept.slice(0, 2).toUpperCase()}102`, title: "Engineering Mathematics" },
          { code: `${dept.slice(0, 2).toUpperCase()}103`, title: "Applied Sciences" },
          { code: `${dept.slice(0, 2).toUpperCase()}104`, title: "Problem Solving & Computing" },
        ];

  let courseCursor = 0;
  const nextCourse = () => {
    const c = fallbackCourses[courseCursor % fallbackCourses.length];
    courseCursor += 1;
    return c;
  };

  // Build 8 periods across working days Mon-Fri:
  // - Two 3-continuous-period Labs per week: Tue P2-P4 and Thu P6-P8
  // - One P.E.T period per week: Fri P7
  // - One Library period per week: Wed P8
  // - Remaining periods: department courses
  const lab1Course = fallbackCourses[0];
  const lab2Course = fallbackCourses[1] || fallbackCourses[0];

  const slotsToWrite: Array<{
    department: string;
    semester: number;
    dayOfWeek: string;
    periodNumber: number;
    slotType: string;
    courseCode: string | null;
    courseTitle: string | null;
    label: string;
  }> = [];

  for (const day of WORKING_DAYS_ORDER) {
    for (const period of PERIOD_SLOTS) {
      if (day === "Tuesday" && period >= 2 && period <= 4) {
        slotsToWrite.push({
          department: dept,
          semester: sem,
          dayOfWeek: day,
          periodNumber: period,
          slotType: "LAB",
          courseCode: `${lab1Course.code}-LAB`,
          courseTitle: `${lab1Course.title} Lab (3-Period Continuous)`,
          label: `${lab1Course.code} Lab (P2-P4)`,
        });
        continue;
      }

      if (day === "Thursday" && period >= 6 && period <= 8) {
        slotsToWrite.push({
          department: dept,
          semester: sem,
          dayOfWeek: day,
          periodNumber: period,
          slotType: "LAB",
          courseCode: `${lab2Course.code}-LAB`,
          courseTitle: `${lab2Course.title} Lab (3-Period Continuous)`,
          label: `${lab2Course.code} Lab (P6-P8)`,
        });
        continue;
      }

      if (day === "Friday" && period === 7) {
        slotsToWrite.push({
          department: dept,
          semester: sem,
          dayOfWeek: day,
          periodNumber: period,
          slotType: "PET",
          courseCode: "PET",
          courseTitle: "Physical Education & Training (P.E.T)",
          label: "P.E.T Period",
        });
        continue;
      }

      if (day === "Wednesday" && period === 8) {
        slotsToWrite.push({
          department: dept,
          semester: sem,
          dayOfWeek: day,
          periodNumber: period,
          slotType: "LIBRARY",
          courseCode: "LIB",
          courseTitle: "Central Library & Reference Hour",
          label: "Library Period",
        });
        continue;
      }

      const c = nextCourse();
      slotsToWrite.push({
        department: dept,
        semester: sem,
        dayOfWeek: day,
        periodNumber: period,
        slotType: "COURSE",
        courseCode: c.code,
        courseTitle: c.title,
        label: `${c.code} · ${c.title}`,
      });
    }
  }

  for (const s of slotsToWrite) {
    await prisma.timetableSlot.upsert({
      where: {
        department_semester_dayOfWeek_periodNumber: {
          department: s.department,
          semester: s.semester,
          dayOfWeek: s.dayOfWeek,
          periodNumber: s.periodNumber,
        },
      },
      update: {
        slotType: s.slotType,
        courseCode: s.courseCode,
        courseTitle: s.courseTitle,
        label: s.label,
      },
      create: s,
    });
  }

  return prisma.timetableSlot.findMany({
    where: { department: dept, semester: sem },
    orderBy: [{ dayOfWeek: "asc" }, { periodNumber: "asc" }],
  });
}
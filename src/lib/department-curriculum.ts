import type { CourseOption, TimetableSlotRow } from "@/components/DashboardClient";

export interface DeptCourseDef {
  code: string;
  title: string;
  credits: number;
}

export const DEPARTMENT_COURSES: Record<string, DeptCourseDef[]> = {
  "AI&DS": [
    { code: "HS3151", title: "Professional English", credits: 3 },
    { code: "GE3152", title: "Heritage of Tamil", credits: 1 },
    { code: "MA3151", title: "Matrices and Calculus", credits: 4 },
    { code: "GE3151", title: "Problem Solving and Python Programming", credits: 3 },
    { code: "PH3151", title: "Engineering Physics", credits: 3 },
    { code: "CY3151", title: "Engineering Chemistry", credits: 3 },
  ],
  CSE: [
    { code: "CS3351", title: "Digital Principles and Computer Organization", credits: 4 },
    { code: "CS3352", title: "Foundations of Data Science", credits: 3 },
    { code: "CS3301", title: "Data Structures", credits: 3 },
    { code: "CS3391", title: "Object Oriented Programming", credits: 3 },
    { code: "CS3452", title: "Theory of Computation", credits: 3 },
    { code: "CS3311", title: "Data Structures Laboratory", credits: 2 },
  ],
  IT: [
    { code: "IT3301", title: "Data Structures and Algorithms", credits: 3 },
    { code: "CS3351", title: "Digital Principles and Computer Organization", credits: 4 },
    { code: "CS3452", title: "Theory of Computation", credits: 3 },
    { code: "IT3401", title: "Web Essentials", credits: 3 },
    { code: "IT3501", title: "Information Security", credits: 3 },
    { code: "IT3311", title: "Web Essentials Laboratory", credits: 2 },
  ],
  ECE: [
    { code: "EC3354", title: "Signals and Systems", credits: 4 },
    { code: "EC3353", title: "Electronic Devices and Circuits", credits: 3 },
    { code: "EC3352", title: "Digital Systems Design", credits: 4 },
    { code: "EC3351", title: "Control Systems", credits: 3 },
    { code: "EC3401", title: "Networks and Security", credits: 3 },
    { code: "EC3361", title: "Electronic Circuits Laboratory", credits: 2 },
  ],
  EEE: [
    { code: "EE3301", title: "Electromagnetic Fields", credits: 4 },
    { code: "EE3302", title: "Digital Logic Circuits", credits: 4 },
    { code: "EE3303", title: "Electrical Machines - I", credits: 4 },
    { code: "EC3355", title: "Electronic Devices and Circuits", credits: 3 },
    { code: "EE3401", title: "Transmission and Distribution", credits: 3 },
    { code: "EE3311", title: "Electrical Machines Laboratory - I", credits: 2 },
  ],
  FT: [
    { code: "FT3301", title: "Food Chemistry and Nutrition", credits: 3 },
    { code: "FT3302", title: "Food Microbiology", credits: 3 },
    { code: "FT3303", title: "Unit Operations in Food Processing", credits: 4 },
    { code: "FT3304", title: "Post Harvest Technology", credits: 3 },
    { code: "FT3401", title: "Food Packaging and Preservation", credits: 3 },
    { code: "FT3311", title: "Food Analysis Laboratory", credits: 2 },
  ],
  CIVIL: [
    { code: "CE3301", title: "Mechanics of Materials", credits: 4 },
    { code: "CE3302", title: "Fluid Mechanics", credits: 4 },
    { code: "CE3303", title: "Water Supply and Wastewater Engineering", credits: 3 },
    { code: "CE3351", title: "Surveying and Levelling", credits: 3 },
    { code: "CE3401", title: "Construction Materials and Technology", credits: 3 },
    { code: "CE3361", title: "Surveying Laboratory", credits: 2 },
  ],
  MECHANICAL: [
    { code: "ME3351", title: "Engineering Mechanics", credits: 4 },
    { code: "ME3391", title: "Engineering Thermodynamics", credits: 4 },
    { code: "ME3392", title: "Fluid Mechanics and Machinery", credits: 4 },
    { code: "ME3393", title: "Manufacturing Processes", credits: 3 },
    { code: "ME3491", title: "Theory of Machines", credits: 3 },
    { code: "ME3381", title: "Manufacturing Technology Laboratory", credits: 2 },
  ],
  MBA: [
    { code: "BA4101", title: "Economic Analysis for Business", credits: 3 },
    { code: "BA4102", title: "Principles of Management", credits: 3 },
    { code: "BA4103", title: "Accounting for Management", credits: 4 },
    { code: "BA4104", title: "Organizational Behaviour", credits: 3 },
    { code: "BA4105", title: "Statistics for Management", credits: 3 },
    { code: "BA4106", title: "Marketing Management", credits: 3 },
  ],
};

export function normalizeDeptKey(dept: string | null | undefined): string {
  const cleaned = (dept || "AI&DS").trim().toUpperCase();
  if (cleaned === "AIDS" || cleaned === "AI & DS" || cleaned === "AI&DS") return "AI&DS";
  if (cleaned === "MECH") return "MECHANICAL";
  return DEPARTMENT_COURSES[cleaned] ? cleaned : "CSE";
}

export function resolveDepartmentCourses(
  department: string | null | undefined,
  semester: number | null | undefined,
  existingCourses: CourseOption[]
): CourseOption[] {
  const key = normalizeDeptKey(department);
  const sem = semester ?? 1;
  const defs = DEPARTMENT_COURSES[key] || DEPARTMENT_COURSES.CSE;

  const base: CourseOption[] = defs.map((d, idx) => ({
    id: `dept-${key}-s${sem}-${idx}`,
    code: d.code,
    title: d.title,
    credits: d.credits,
    term: `Sem ${sem}`,
    department: key,
  }));

  const seenCodes = new Set(base.map((c) => c.code.toUpperCase()));
  const extras = existingCourses.filter((c) => {
    const sameDept = normalizeDeptKey(c.department) === key;
    const isNew = !seenCodes.has((c.code || "").toUpperCase());
    return sameDept && isNew;
  });

  return [...base, ...extras];
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;

export function buildDepartmentTimetable(
  department: string | null | undefined,
  semester: number | null | undefined,
  existingSlots: TimetableSlotRow[]
): TimetableSlotRow[] {
  const key = normalizeDeptKey(department);
  const sem = semester ?? 1;

  const direct = existingSlots.filter(
    (s) => normalizeDeptKey(s.department) === key && s.semester === sem
  );
  if (direct.length >= 20) return direct;

  const defs = DEPARTMENT_COURSES[key] || DEPARTMENT_COURSES.CSE;
  const labCourse = defs[defs.length - 1] || defs[0];
  const theoryCourses = defs.slice(0, Math.max(1, defs.length - 1));
  const rows: TimetableSlotRow[] = [];

  DAYS.forEach((day, dIdx) => {
    for (let p = 1; p <= 8; p++) {
      let slotType = "THEORY";
      let course = theoryCourses[(dIdx + p) % theoryCourses.length];
      let label = course.title;

      if (day === "Tuesday" && p >= 2 && p <= 4) {
        slotType = "LAB";
        course = labCourse;
        label = `${labCourse.title} (Lab)`;
      } else if (day === "Thursday" && p >= 6 && p <= 8) {
        slotType = "LAB";
        course = labCourse;
        label = `${labCourse.title} (Lab)`;
      } else if (day === "Wednesday" && p === 8) {
        slotType = "LIBRARY";
        course = { code: "LIB", title: "Central Library & Reference Hour", credits: 0 };
        label = course.title;
      } else if (day === "Friday" && p === 7) {
        slotType = "PET";
        course = { code: "PET", title: "Physical Education & Training", credits: 0 };
        label = course.title;
      }

      rows.push({
        id: `tt-${key}-s${sem}-${day}-p${p}`,
        department: key,
        semester: sem,
        dayOfWeek: day,
        periodNumber: p,
        slotType,
        courseCode: course.code,
        courseTitle: course.title,
        label,
      });
    }
  });

  return rows;
}

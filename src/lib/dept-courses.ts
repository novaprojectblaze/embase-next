import { prisma } from "@/lib/prisma";

interface CourseSeedSpec {
  code: string;
  title: string;
  credits: number;
  term: string;
  department: string;
}

const DEPT_COURSE_CATALOG: Record<
  string,
  { prefix: string; subjects: [string, string, string, string, string, string] }
> = {
  "AI&DS": {
    prefix: "AD",
    subjects: [
      "Foundations of Data Science",
      "Machine Learning Algorithms",
      "Deep Learning & Neural Networks",
      "Natural Language Processing",
      "Big Data Analytics",
      "Artificial Intelligence Ethics & Systems",
    ],
  },
  ECE: {
    prefix: "EC",
    subjects: [
      "Signals and Systems",
      "Analog & Digital Circuits",
      "Microprocessors & Microcontrollers",
      "Digital Signal Processing",
      "VLSI Design",
      "Wireless & Optical Communication",
    ],
  },
  EEE: {
    prefix: "EE",
    subjects: [
      "Circuit Theory & Network Analysis",
      "Electrical Machines I",
      "Power Systems Engineering",
      "Power Electronics & Drives",
      "Control Systems Engineering",
      "Smart Grid & Renewable Energy",
    ],
  },
  CSE: {
    prefix: "CS",
    subjects: [
      "Data Structures & Algorithms",
      "Object-Oriented Programming",
      "Database Management Systems",
      "Operating Systems",
      "Computer Networks",
      "Software Engineering & Cloud",
    ],
  },
  IT: {
    prefix: "IT",
    subjects: [
      "Web Technologies & Full Stack",
      "Information Security & Cryptography",
      "Cloud Infrastructure & DevOps",
      "Distributed Systems",
      "Mobile Application Engineering",
      "Enterprise Data Management",
    ],
  },
  FT: {
    prefix: "FT",
    subjects: [
      "Food Chemistry & Nutrition",
      "Food Microbiology & Safety",
      "Unit Operations in Food Processing",
      "Food Preservation & Packaging",
      "Dairy & Bakery Technology",
      "Food Quality Assurance & Regulations",
    ],
  },
  CIVIL: {
    prefix: "CE",
    subjects: [
      "Mechanics of Solids",
      "Structural Analysis",
      "Geotechnical Engineering",
      "Fluid Mechanics & Hydraulics",
      "Transportation & Highway Engineering",
      "Environmental Engineering",
    ],
  },
  MECHANICAL: {
    prefix: "ME",
    subjects: [
      "Engineering Thermodynamics",
      "Kinematics & Dynamics of Machinery",
      "Manufacturing Processes",
      "Heat and Mass Transfer",
      "Design of Machine Elements",
      "Mechatronics & Automation",
    ],
  },
  MBA: {
    prefix: "MB",
    subjects: [
      "Principles of Management & OB",
      "Managerial Economics",
      "Financial & Cost Accounting",
      "Marketing Management",
      "Operations & Supply Chain",
      "Strategic Management & Analytics",
    ],
  },
};

export function getSixCourseSpecsForDepartment(
  department: string | null | undefined,
  semester: number | null | undefined
): CourseSeedSpec[] {
  const cleanDept = (department || "CSE").trim();
  const sem = Math.max(1, Math.min(8, Number(semester || 1)));
  const term = `Sem-${sem}`;

  const matched = DEPT_COURSE_CATALOG[cleanDept];
  const prefix = matched
    ? matched.prefix
    : cleanDept.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "GN";
  const subjects: [string, string, string, string, string, string] = matched
    ? matched.subjects
    : [
        `${cleanDept} Core Foundations I`,
        `${cleanDept} Core Foundations II`,
        `${cleanDept} Applied Systems`,
        `${cleanDept} Analytical Methods`,
        `${cleanDept} Industry Practicum`,
        `${cleanDept} Capstone Seminar`,
      ];

  return subjects.map((title, idx) => ({
    code: `${prefix}${sem}0${idx + 1}`,
    title,
    credits: idx < 4 ? 4 : 3,
    term,
    department: cleanDept,
  }));
}

export async function ensureDepartmentCourses(
  department: string | null | undefined,
  semester: number | null | undefined
) {
  const specs = getSixCourseSpecsForDepartment(department, semester);
  const courses = [];
  for (const spec of specs) {
    const course = await prisma.course.upsert({
      where: { code: spec.code },
      update: {
        title: spec.title,
        credits: spec.credits,
        term: spec.term,
        department: spec.department,
      },
      create: {
        code: spec.code,
        title: spec.title,
        credits: spec.credits,
        term: spec.term,
        department: spec.department,
      },
    });
    courses.push(course);
  }
  return courses;
}

export async function ensureDepartmentCoursesAndEnrollUser(
  userId: string,
  department: string | null | undefined,
  semester: number | null | undefined
) {
  const courses = await ensureDepartmentCourses(department, semester);
  for (const course of courses) {
    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId, courseId: course.id } },
      update: {},
      create: {
        userId,
        courseId: course.id,
        attendancePct: 100,
        feeStatus: "Pending",
        grade: "A",
      },
    });
  }
  return courses;
}
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { ensureDepartmentCourses } from "@/lib/dept-courses";

const TAMIL_FACULTY_POOL = [
  { name: "Dr. Karthikeyan Sundaram", phone: "+91 98401 22101", dob: "1982-04-14", address: "18 Gandhi Nagar, Adyar, Chennai, TN" },
  { name: "Dr. Kavitha Natarajan", phone: "+91 98401 22102", dob: "1985-07-22", address: "42 Kamarajar Salai, Mylapore, Chennai, TN" },
  { name: "Prof. Senthil Murugan", phone: "+91 98401 22103", dob: "1980-11-09", address: "7 Bharathi Street, T. Nagar, Chennai, TN" },
  { name: "Dr. Meenakshi Subramanian", phone: "+91 98401 22104", dob: "1984-02-19", address: "29 Anna Salai, Guindy, Chennai, TN" },
  { name: "Prof. Vigneshwaran Palani", phone: "+91 98401 22105", dob: "1987-09-03", address: "14 Nehru Road, Velachery, Chennai, TN" },
  { name: "Dr. Anitha Ramanathan", phone: "+91 98401 22106", dob: "1983-06-27", address: "53 Thiruvalluvar Nagar, Besant Nagar, Chennai, TN" },
  { name: "Prof. Saravanan Arumugam", phone: "+91 98401 22107", dob: "1979-12-11", address: "81 Periyar Pathai, Kodambakkam, Chennai, TN" },
  { name: "Dr. Revathi Krishnan", phone: "+91 98401 22108", dob: "1986-03-08", address: "12 Valluvar Kottam High Rd, Nungambakkam, Chennai, TN" },
  { name: "Prof. Prabhu Selvam", phone: "+91 98401 22109", dob: "1988-08-17", address: "64 West Masi Street, Madurai, TN" },
  { name: "Dr. Deepa Muthukumar", phone: "+91 98401 22110", dob: "1984-10-25", address: "23 Avinashi Road, Peelamedu, Coimbatore, TN" },
  { name: "Prof. Balaji Venkatachalam", phone: "+91 98401 22111", dob: "1981-01-30", address: "9 Thillai Nagar Main Rd, Tiruchirappalli, TN" },
  { name: "Dr. Janani Balasubramanian", phone: "+91 98401 22112", dob: "1985-05-16", address: "37 Saradha College Rd, Fairlands, Salem, TN" },
  { name: "Prof. Dinesh Kumaravel", phone: "+91 98401 22113", dob: "1989-07-04", address: "19 Mettur Road, Erode, TN" },
  { name: "Dr. Priya Duraisamy", phone: "+91 98401 22114", dob: "1983-11-29", address: "46 South Car Street, Palayamkottai, Tirunelveli, TN" },
  { name: "Prof. Madhankumar Rajendran", phone: "+91 98401 22115", dob: "1986-02-12", address: "11 Katpadi Main Rd, Vellore, TN" },
  { name: "Dr. Suganya Thirumalai", phone: "+91 98401 22116", dob: "1982-09-21", address: "28 South Main Street, Thanjavur, TN" },
  { name: "Prof. Gokulakrishnan Devaraj", phone: "+91 98401 22117", dob: "1988-12-05", address: "52 Paramathi Rd, Namakkal, TN" },
  { name: "Dr. Nandhini Shanmugam", phone: "+91 98401 22118", dob: "1984-04-18", address: "15 Gandhi Bazaar Rd, Karaikudi, TN" },
  { name: "Prof. Arunachalam Chellappan", phone: "+91 98401 22119", dob: "1978-08-26", address: "73 Trunk Road, Kumbakonam, TN" },
  { name: "Dr. Gayathri Ramasamy", phone: "+91 98401 22120", dob: "1987-01-13", address: "31 Bazaar Street, Kanchipuram, TN" },
  { name: "Prof. Harishankar Mani", phone: "+91 98401 22121", dob: "1989-06-09", address: "22 Kumaran Road, Tiruppur, TN" },
  { name: "Dr. Pavithra Sekar", phone: "+91 98401 22122", dob: "1985-10-02", address: "60 Palace Road, Nagercoil, TN" },
  { name: "Prof. Tamilselvan Mariappan", phone: "+91 98401 22123", dob: "1981-03-23", address: "16 Kovai Main Rd, Pollachi, TN" },
  { name: "Dr. Kavya Pandian", phone: "+91 98401 22124", dob: "1986-12-19", address: "44 Big Bazaar St, Dindigul, TN" },
];

export const DEPARTMENTS_LIST = [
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

export const DEFAULT_FACULTY_PASSWORD = "Faculty@123";

function slugDept(dept: string): string {
  return dept.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function slugCode(code: string): string {
  return code.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export async function seedFacultyForAllCourses() {
  for (const dept of DEPARTMENTS_LIST) {
    for (let sem = 1; sem <= 8; sem++) {
      await ensureDepartmentCourses(dept, sem);
    }
  }

  const allCourses = await prisma.course.findMany({
    orderBy: [{ department: "asc" }, { term: "asc" }, { code: "asc" }],
  });

  const passwordHash = await bcrypt.hash(DEFAULT_FACULTY_PASSWORD, 12);
  const directory: Array<{
    department: string;
    term: string;
    courseCode: string;
    courseTitle: string;
    facultyName: string;
    codeId: string;
    email: string;
    password: string;
    phone: string;
    dateOfBirth: string;
    address: string;
  }> = [];

  for (let i = 0; i < allCourses.length; i++) {
    const course = allCourses[i];
    const dept = course.department || "GENERAL";
    const person = TAMIL_FACULTY_POOL[i % TAMIL_FACULTY_POOL.length];
    const firstName = person.name
      .replace(/^(Dr\.|Prof\.)\s+/i, "")
      .split(/\s+/)[0]
      .toLowerCase();

    const email = `${firstName}.${slugDept(dept)}.${slugCode(course.code)}@campuspulse.edu.in`;
    const codeId = `FAC-${slugDept(dept).toUpperCase()}-${String(i + 1).padStart(3, "0")}`;

    await prisma.user.upsert({
      where: { email },
      update: {
        name: person.name,
        role: "FACULTY",
        department: dept,
        codeId,
        phone: person.phone,
        dateOfBirth: person.dob,
        address: person.address,
      },
      create: {
        name: person.name,
        email,
        passwordHash,
        role: "FACULTY",
        department: dept,
        codeId,
        phone: person.phone,
        dateOfBirth: person.dob,
        address: person.address,
      },
    });

    directory.push({
      department: dept,
      term: course.term,
      courseCode: course.code,
      courseTitle: course.title,
      facultyName: person.name,
      codeId,
      email,
      password: DEFAULT_FACULTY_PASSWORD,
      phone: person.phone,
      dateOfBirth: person.dob,
      address: person.address,
    });
  }

  return directory;
}
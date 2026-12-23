import { prisma } from "@/lib/prisma";

export function getAcademicYearFromSemester(semester: number | null | undefined): number {
  const sem = Math.max(1, Math.min(8, Number(semester || 1)));
  return Math.ceil(sem / 2);
}

export function formatAcademicYear(year: number | null | undefined): string {
  const y = Math.max(1, Math.min(4, Number(year || 1)));
  return `Year ${y}`;
}

export async function isFacultyClassAdvisorForStudent(
  facultyId: string,
  facultyDepartment: string | null | undefined,
  studentDepartment: string | null | undefined,
  studentSemester: number | null | undefined
): Promise<boolean> {
  if (!facultyDepartment || !studentDepartment) return false;
  if (facultyDepartment.trim() !== studentDepartment.trim()) return false;

  const year = getAcademicYearFromSemester(studentSemester);
  const assignment = await prisma.classAdvisorAssignment.findUnique({
    where: {
      department_academicYear: {
        department: studentDepartment.trim(),
        academicYear: year,
      },
    },
    select: { advisorId: true },
  });

  return assignment?.advisorId === facultyId;
}
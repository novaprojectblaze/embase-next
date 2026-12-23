export interface FirstYearSubject {
  code: string;
  name: string;
  semester: 1 | 2;
}

export const FIRST_YEAR_SUBJECTS: FirstYearSubject[] = [
  {
    "code": "HS3151",
    "name": "Professional English",
    "semester": 1
  },
  {
    "code": "GE3152",
    "name": "Heritage of Tamil",
    "semester": 1
  },
  {
    "code": "MA3151",
    "name": "Matrices and Calculus",
    "semester": 1
  },
  {
    "code": "GE3151",
    "name": "Problem Solving and Python Programming",
    "semester": 2
  },
  {
    "code": "PH3151",
    "name": "Engineering Physics",
    "semester": 2
  },
  {
    "code": "CY3151",
    "name": "Engineering Chemistry",
    "semester": 2
  }
];

export function isFirstYearSemester(semester?: number | null): boolean {
  return semester === 1 || semester === 2;
}

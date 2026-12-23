export type PortalRole = "STUDENT" | "FACULTY" | "ADMIN";

export const DEPARTMENTS = [
  "AI&DS",
  "CSE",
  "IT",
  "ECE",
  "EEE",
  "FT",
  "Civil",
  "Mechanical",
  "MBA",
] as const;

export type DepartmentName = (typeof DEPARTMENTS)[number];

export interface TimetableVisibilityState {
  canViewTimetable: boolean;
  requiresDepartmentSelection: boolean;
  selectedDepartment: string | null;
  reason?: string;
}

export function resolveTimetableVisibility(
  role: PortalRole,
  selectedDepartment?: string | null
): TimetableVisibilityState {
  if (role === "STUDENT") {
    return {
      canViewTimetable: true,
      requiresDepartmentSelection: false,
      selectedDepartment: null,
    };
  }

  if (role === "ADMIN") {
    const trimmed = selectedDepartment?.trim() || "";
    if (!trimmed) {
      return {
        canViewTimetable: false,
        requiresDepartmentSelection: true,
        selectedDepartment: null,
        reason: "Select a department to view its timetable.",
      };
    }
    return {
      canViewTimetable: true,
      requiresDepartmentSelection: false,
      selectedDepartment: trimmed,
    };
  }

  // FACULTY: timetable hidden by default
  return {
    canViewTimetable: false,
    requiresDepartmentSelection: false,
    selectedDepartment: null,
    reason: "Timetable view is disabled for faculty accounts.",
  };
}

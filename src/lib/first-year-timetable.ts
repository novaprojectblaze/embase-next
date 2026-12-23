export interface TimetableSlot {
  period: string;
  time: string;
  value: string;
  spansNext?: boolean;
  continuedFromPrev?: boolean;
}

export interface DayTimetable {
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  morningSlot: string;
  slots: TimetableSlot[];
}

export const AIDS_FIRST_YEAR_TIMETABLE_META = {
  department: "AI&DS",
  year: 1,
  preSlot: { label: "LANGUAGE QUEST", time: "09.00 - 09.25" },
  breaks: [
    { afterPeriod: 2, label: "BREAK", time: "11.05 - 11.20" },
    { afterPeriod: 4, label: "LUNCH", time: "01.00 - 01.45" },
    { afterPeriod: 6, label: "BREAK", time: "03.25 - 03.40" },
  ],
};

export const AIDS_FIRST_YEAR_TIMETABLE: DayTimetable[] = [
  {
    day: "Monday",
    morningSlot: "LANGUAGE QUEST",
    slots: [
      { period: "1", time: "09.25 - 10.15", value: "PSPP", spansNext: true },
      { period: "2", time: "10.15 - 11.05", value: "PSPP", continuedFromPrev: true },
      { period: "3", time: "11.20 - 12.10", value: "ENG LAB (LAB 4)", spansNext: true },
      { period: "4", time: "12.10 - 01.00", value: "ENG LAB (LAB 4)", continuedFromPrev: true },
      { period: "5", time: "01.45 - 02.35", value: "EP" },
      { period: "6", time: "02.35 - 03.25", value: "MC" },
      { period: "7", time: "03.40 - 04.30", value: "PE-I" },
    ],
  },
  {
    day: "Tuesday",
    morningSlot: "LANGUAGE QUEST",
    slots: [
      { period: "1", time: "09.25 - 10.15", value: "EP" },
      { period: "2", time: "10.15 - 11.05", value: "EC" },
      { period: "3", time: "11.20 - 12.10", value: "MC" },
      { period: "4", time: "12.10 - 01.00", value: "LIB" },
      { period: "5", time: "01.45 - 02.35", value: "PE-I" },
      { period: "6", time: "02.35 - 03.25", value: "PSPP" },
      { period: "7", time: "03.40 - 04.30", value: "MENTOR" },
    ],
  },
  {
    day: "Wednesday",
    morningSlot: "LANGUAGE QUEST",
    slots: [
      { period: "1", time: "09.25 - 10.15", value: "PSPP" },
      { period: "2", time: "10.15 - 11.05", value: "MC" },
      { period: "3", time: "11.20 - 12.10", value: "PE-I" },
      { period: "4", time: "12.10 - 01.00", value: "PED" },
      { period: "5", time: "01.45 - 02.35", value: "PSPP" },
      { period: "6", time: "02.35 - 03.25", value: "EP" },
      { period: "7", time: "03.40 - 04.30", value: "EC" },
    ],
  },
  {
    day: "Thursday",
    morningSlot: "LANGUAGE QUEST",
    slots: [
      { period: "1", time: "09.25 - 10.15", value: "EC", spansNext: true },
      { period: "2", time: "10.15 - 11.05", value: "EC", continuedFromPrev: true },
      { period: "3", time: "11.20 - 12.10", value: "PSPP LAB (LAB 2)", spansNext: true },
      { period: "4", time: "12.10 - 01.00", value: "PSPP LAB (LAB 2)", continuedFromPrev: true },
      { period: "5", time: "01.45 - 02.35", value: "PE-I" },
      { period: "6", time: "02.35 - 03.25", value: "EC" },
      { period: "7", time: "03.40 - 04.30", value: "MC (TUT)" },
    ],
  },
  {
    day: "Friday",
    morningSlot: "LANGUAGE QUEST",
    slots: [
      { period: "1", time: "09.25 - 10.15", value: "MC", spansNext: true },
      { period: "2", time: "10.15 - 11.05", value: "MC", continuedFromPrev: true },
      { period: "3", time: "11.20 - 12.10", value: "PHY/CHE LAB", spansNext: true },
      { period: "4", time: "12.10 - 01.00", value: "PHY/CHE LAB", continuedFromPrev: true },
      { period: "5", time: "01.45 - 02.35", value: "PSPP" },
      { period: "6", time: "02.35 - 03.25", value: "P.T" },
      { period: "7", time: "03.40 - 04.30", value: "P.T" },
    ],
  },
  {
    day: "Saturday",
    morningSlot: "LANGUAGE QUEST",
    slots: [
      { period: "1", time: "09.25 - 10.15", value: "PE-I" },
      { period: "2", time: "10.15 - 11.05", value: "EC" },
      { period: "3", time: "11.20 - 12.10", value: "EP" },
      { period: "4", time: "12.10 - 01.00", value: "PSPP" },
      { period: "5", time: "01.45 - 02.35", value: "MC" },
      { period: "6", time: "02.35 - 03.25", value: "HT" },
      { period: "7", time: "03.40 - 04.30", value: "EP" },
    ],
  },
];

export const FIRST_YEAR_TIMETABLE_META = AIDS_FIRST_YEAR_TIMETABLE_META;
export const FIRST_YEAR_TIMETABLE = AIDS_FIRST_YEAR_TIMETABLE;

export function isAiDsFirstYear(department?: string | null, semester?: number | null): boolean {
  const isAiDs = (department || "").trim().toUpperCase() === "AI&DS";
  const isFirstYear = semester === 1 || semester === 2;
  return isAiDs && isFirstYear;
}

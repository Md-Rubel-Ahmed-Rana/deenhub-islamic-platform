export type PrayerStatus = "present" | "absent" | null;

export interface IMusolli {
  id: string;
  serial: number;
  name: string;
  fatherName: string;
  age: number | null;
  isActive?: boolean;
}

export interface IDayPrayerRecord {
  fajr: PrayerStatus;
  esha: PrayerStatus;
}

// dateKey format: "DD/MM/YYYY" (e.g. "15/12/2026")
export type TAttendanceByDate = Record<
  string,
  Record<string, IDayPrayerRecord>
>;

export interface IRijalulFazrSheet {
  syncId: string;
  mosqueName: string;
  programTitle: string;
  startDate: string; // "15/12/2026"
  totalDays: number; // 40
  musollis: IMusolli[];
  attendance: TAttendanceByDate;
  updatedAt?: Date;
}

export interface IMusolliResultSummary {
  musolliId: string;
  serial: number;
  name: string;
  fatherName: string;
  age: number | null;
  fajrPresent: number;
  eshaPresent: number;
  totalPresent: number;
  totalMarked: number;
  attendancePercentage: number;
}

import { Types } from "mongoose";
import { PrayerWaqth } from "../masjid/masjid.interface";

export type IAttendanceSession = {
  masjid_id: Types.ObjectId;
  attendance_date: string; // YYYY-MM-DD
  prayer_waqth: PrayerWaqth;
};

export enum AttendanceStatus {
  PRESENT = "present",
  ABSENT = "absent",
  UNMARKED = "unmarked",
}

export type IAttendanceRecord = {
  masjid_id: Types.ObjectId;
  session_id: Types.ObjectId;
  musolli_id: number;
  status: AttendanceStatus;
};

export type ICreateAttendanceSessionPayload = {
  masjid_id: string;
  attendance_date: string;
  prayer_waqth?: PrayerWaqth;
  initialize_records?: boolean;
};

export type IMarkAttendancePayload = {
  masjid_id: string;
  attendance_date: string;
  prayer_waqth: PrayerWaqth;
  musolli_id: number;
  status: AttendanceStatus;
};

export type IBulkAttendanceItem = {
  musolli_id: number;
  status: AttendanceStatus;
  prayer_waqth?: PrayerWaqth;
};

export type IBulkAttendancePayload = {
  masjid_id: string;
  attendance_date: string;
  prayer_waqth?: PrayerWaqth;
  records: IBulkAttendanceItem[];
};

export type IWaqthSummary = {
  present: number;
  absent: number;
  unmarked: number;
};

export type IDailyAttendanceRow = {
  musolli_id: number;
  serial: number;
  name: string;
  father_name: string;
  age: number | null;
  attendance: Partial<Record<PrayerWaqth, AttendanceStatus>>;
};

export type IMasjidAttendanceHeader = {
  _id: Types.ObjectId;
  name: string;
  address: string;
  city: string;
  country: string;
  starting_date?: Date;
  ending_date?: Date;
  prayer_waqths: PrayerWaqth[];
};

export type IDailyAttendanceSheet = {
  masjid: IMasjidAttendanceHeader;
  attendance_date: string;
  day_number: number | null;
  total_days: number | null;
  prayer_waqths: PrayerWaqth[];
  sessions: {
    _id: Types.ObjectId;
    prayer_waqth: PrayerWaqth;
    attendance_date: string;
  }[];
  summary: {
    total_musolli: number;
    by_waqth: Partial<Record<PrayerWaqth, IWaqthSummary>>;
  };
  rows: IDailyAttendanceRow[];
};

export type ILeaderboardItem = {
  musolli_id: number;
  serial: number;
  name: string;
  father_name: string;
  age: number | null;
  by_waqth: Partial<Record<PrayerWaqth, IWaqthSummary>>;
  total_present: number;
  total_absent: number;
  total_marked: number;
  total_possible: number;
  attendance_percentage: number;
};

export type IAttendanceResultResponse = {
  masjid: IMasjidAttendanceHeader;
  prayer_waqths: PrayerWaqth[];
  recorded_dates_count: number;
  total_sessions_count: number;
  total_musolli: number;
  leaderboard: ILeaderboardItem[];
};

export type IMusolliAttendanceHistory = {
  masjid: IMasjidAttendanceHeader;
  musolli: {
    musolli_id: number;
    serial: number;
    name: string;
    father_name: string;
    age: number | null;
  };
  prayer_waqths: PrayerWaqth[];
  summary: {
    by_waqth: Partial<Record<PrayerWaqth, IWaqthSummary>>;
    total_present: number;
    total_absent: number;
    total_marked: number;
    total_possible: number;
    attendance_percentage: number;
  };
  history: {
    attendance_date: string;
    attendance: Partial<Record<PrayerWaqth, AttendanceStatus>>;
  }[];
};

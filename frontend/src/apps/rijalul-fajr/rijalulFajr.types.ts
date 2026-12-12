export enum PrayerWaqth {
  FAJR = "fajr",
  DHUHR = "dhuhr",
  ASR = "asr",
  MAGHRIB = "maghrib",
  ISHA = "isha",
}

export enum AttendanceStatus {
  PRESENT = "present",
  ABSENT = "absent",
  UNMARKED = "unmarked",
}

export enum PrizePosition {
  FIRST = 1,
  SECOND = 2,
  THIRD = 3,
}

export type IPrize = {
  _id?: string;
  masjid_id: string;
  position: PrizePosition;
  title: string;
  description?: string;
  winner_musolli_id?: number | null;
};

export type IPrizeInput = {
  position: PrizePosition;
  title: string;
  description?: string;
  winner_musolli_id?: number | null;
};

export type IMasjid = {
  _id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  login_id: number | string;
  login_password?: string;
  starting_date?: string;
  ending_date?: string;
  prayer_waqths: PrayerWaqth[];
  prizes?: IPrize[];
};

export type IMusolli = {
  masjid_id: string;
  serial: number;
  musolli_id: number;
  name: string;
  father_name: string;
  age: number | null;
  is_active?: boolean;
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

export type IDailyAttendanceSheet = {
  masjid: IMasjid;
  attendance_date: string;
  day_number: number | null;
  total_days: number | null;
  prayer_waqths: PrayerWaqth[];
  sessions: {
    _id: string;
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
  masjid: IMasjid;
  prayer_waqths: PrayerWaqth[];
  recorded_dates_count: number;
  total_sessions_count: number;
  total_musolli: number;
  leaderboard: ILeaderboardItem[];
};

export type IMusolliAttendanceHistory = {
  masjid: IMasjid;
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

export type IApiResponse<T> = {
  statusCode: number;
  success: boolean;
  message?: string | null;
  data: T;
};
